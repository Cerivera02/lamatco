import { pool } from '../../config/database';
import { NotFoundError, ValidationError, ConflictError } from '../../shared/errors/AppError';
import {
  buildPaginationMeta,
  PaginatedResult,
  resolvePagination,
} from '../../shared/types/pagination';
import { AuditAction, AuditEntityType, AuditRequestContext } from '../../shared/audit/audit.types';
import { buildFieldChanges } from '../../shared/audit/audit.utils';
import { auditLogsService } from '../audit-logs/audit-logs.service';
import { specimensService } from '../specimens/specimens.service';
import { projectsRepository } from '../projects/projects.repository';
import { concreteSamplingsRepository } from './concrete-samplings.repository';
import {
  computeReportMetrics,
  buildReportsFromSchedule,
  DEFAULT_TEST_SCHEDULE,
  getReportLabel,
  PublicActiveProject,
  PublicConcreteSampling,
  PublicPendingReport,
  PublicSlumpPhoto,
  ConcreteSamplingAttachmentKind,
  toPublicActiveProject,
  toPublicConcreteSampling,
  toPublicPendingReport,
  toPublicSlumpPhoto,
} from './concrete-samplings.types';
import {
  MAX_SLUMP_PHOTOS,
  getSamplingUploadDir,
  resolveAttachmentAbsolutePath,
  resolveAttachmentExtension,
  buildAttachmentKindPath,
} from './concrete-samplings.storage';
import { mapFieldDataInput } from './concrete-samplings.field-data';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type { UploadedPhotoFile } from './concrete-samplings.upload.types';
import {
  ConcreteSamplingsListQueryInput,
  CreateConcreteSamplingInput,
  PendingReportsQueryInput,
  UpdateCompressionReportInput,
  UpdateConcreteSamplingInput,
  NextCodeQueryInput,
} from './concrete-samplings.validation';

const SAMPLING_FIELD_LABELS: Record<string, string> = {
  code: 'Consecutivo',
  designStrength: "f'c de diseño (kg/cm²)",
  element: 'Elemento',
  remissionNumber: 'Remisión',
  concreteSupplier: 'Proveedor',
  truckNumber: 'Camión',
  slumpCm: 'Revenimiento (cm)',
  sampledCylindersCount: 'Cilindros muestreados',
  notes: 'Notas',
};

function samplingAuditSnapshot(sampling: PublicConcreteSampling) {
  return {
    code: sampling.code,
    designStrength: sampling.designStrength,
    element: sampling.element,
    remissionNumber: sampling.remissionNumber,
    concreteSupplier: sampling.concreteSupplier,
    truckNumber: sampling.truckNumber,
    slumpCm: sampling.slumpCm,
    sampledCylindersCount: sampling.sampledCylindersCount,
    notes: sampling.notes,
  };
}

export class ConcreteSamplingsService {
  async getAll(
    query: ConcreteSamplingsListQueryInput,
  ): Promise<PaginatedResult<PublicConcreteSampling>> {
    const { page, limit, offset } = resolvePagination(query);
    const [rows, total] = await Promise.all([
      concreteSamplingsRepository.findAll(limit, offset, query.projectId),
      concreteSamplingsRepository.countAll(query.projectId),
    ]);

    const reportsMap = await concreteSamplingsRepository.findReportsBySamplingIds(
      rows.map((row) => row.id),
    );

    return {
      items: rows.map((row) =>
        toPublicConcreteSampling(row, reportsMap.get(row.id) ?? []),
      ),
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  async getById(id: string): Promise<PublicConcreteSampling> {
    const sampling = await concreteSamplingsRepository.findById(id);
    if (!sampling) throw new NotFoundError('Muestreo no encontrado');

    const [reports, slumpPhotos] = await Promise.all([
      concreteSamplingsRepository.findReportsBySamplingId(id),
      concreteSamplingsRepository.findAttachmentsBySamplingId(
        id,
        ConcreteSamplingAttachmentKind.SLUMP,
      ),
    ]);

    return toPublicConcreteSampling(sampling, reports, slumpPhotos);
  }

  async getActiveProjects(): Promise<PublicActiveProject[]> {
    const projects = await concreteSamplingsRepository.findActiveProjects();
    return projects.map(toPublicActiveProject);
  }

  async getPendingReports(query: PendingReportsQueryInput): Promise<PublicPendingReport[]> {
    const date = query.date ?? new Date().toISOString().slice(0, 10);
    const rows = await concreteSamplingsRepository.findPendingReports(date);
    return rows.map(toPublicPendingReport);
  }

  async getNextCode(query: NextCodeQueryInput): Promise<{ code: string }> {
    const project = await projectsRepository.findById(query.projectId);
    if (!project) throw new NotFoundError('Proyecto no encontrado');

    const specimen = await specimensService.getActiveById(query.specimenId);

    const code = await concreteSamplingsRepository.previewNextCode(
      query.projectId,
      specimen.abbreviation,
      project.abbreviation,
    );
    return { code };
  }

  async create(
    input: CreateConcreteSamplingInput,
    userId: string,
    audit?: AuditRequestContext,
  ): Promise<PublicConcreteSampling> {
    const project = await projectsRepository.findById(input.projectId);
    if (!project) throw new NotFoundError('Proyecto no encontrado');
    if (!project.is_active) throw new ConflictError('El proyecto no está activo');

    const specimen = await specimensService.getActiveById(input.specimenId);

    const fieldData = mapFieldDataInput(input);
    const sampledAt = fieldData.pourStartAt ?? new Date(input.sampledAt);
    const testSchedule = input.testSchedule ?? DEFAULT_TEST_SCHEDULE;
    const reports = buildReportsFromSchedule(testSchedule);
    const sampledCylindersCount = input.sampledCylindersCount ?? testSchedule.length;

    const db = await pool.connect();

    try {
      await db.query('BEGIN');

      const samplingId = await concreteSamplingsRepository.createWithReports(db, {
        projectId: input.projectId,
        specimenId: specimen.id,
        specimenAbbreviation: specimen.abbreviation,
        projectAbbreviation: project.abbreviation,
        sampledAt,
        element: input.element,
        designStrength: input.designStrength,
        slumpCm: input.slumpCm,
        temperatureC: input.temperatureC,
        mixDesign: input.mixDesign,
        notes: input.notes,
        createdBy: userId,
        reports,
        concreteSupplier: fieldData.concreteSupplier,
        remissionNumber: fieldData.remissionNumber,
        truckNumber: fieldData.truckNumber,
        plantDepartureAt: fieldData.plantDepartureAt,
        pourStartAt: fieldData.pourStartAt ?? sampledAt,
        concreteType: fieldData.concreteType,
        ambientTemperatureC: fieldData.ambientTemperatureC,
        truckVolume: fieldData.truckVolume,
        accumulatedVolume: fieldData.accumulatedVolume,
        responsibleEngineer: fieldData.responsibleEngineer,
        sampledCylindersCount,
        testLocation: fieldData.testLocation,
      });

      await db.query('COMMIT');
      const created = await this.getById(samplingId);

      await auditLogsService.recordFromContext(audit, {
        action: AuditAction.CONCRETE_SAMPLING_CREATE,
        entityType: AuditEntityType.CONCRETE_SAMPLING,
        entityId: created.id,
        entityLabel: created.code,
        summary: `Muestreo registrado: ${created.code} — ${created.project.name}`,
        details: {
          changes: buildFieldChanges({}, samplingAuditSnapshot(created), SAMPLING_FIELD_LABELS),
          context: {
            proyecto: created.project.name,
            cliente: created.project.client.companyName,
            ensayosProgramados: created.reports.length,
            cilindrosMuestreados: created.sampledCylindersCount,
          },
        },
      });

      return created;
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  }

  async update(
    id: string,
    input: UpdateConcreteSamplingInput,
    audit?: AuditRequestContext,
  ): Promise<PublicConcreteSampling> {
    const existing = await concreteSamplingsRepository.findById(id);
    if (!existing) throw new NotFoundError('Muestreo no encontrado');

    const beforeSampling = await this.getById(id);

    const fieldData = mapFieldDataInput(input);
    const pourStartAt = fieldData.pourStartAt;
    const sampledAt = pourStartAt ?? (input.sampledAt ? new Date(input.sampledAt) : undefined);

    const updated = await concreteSamplingsRepository.update(id, {
      sampledAt,
      element: input.element,
      designStrength: input.designStrength,
      slumpCm: input.slumpCm,
      temperatureC: input.temperatureC,
      mixDesign: input.mixDesign,
      notes: input.notes,
      concreteSupplier: fieldData.concreteSupplier,
      remissionNumber: fieldData.remissionNumber,
      truckNumber: fieldData.truckNumber,
      plantDepartureAt: fieldData.plantDepartureAt,
      pourStartAt: fieldData.pourStartAt ?? sampledAt ?? null,
      concreteType: fieldData.concreteType,
      ambientTemperatureC: fieldData.ambientTemperatureC,
      truckVolume: fieldData.truckVolume,
      accumulatedVolume: fieldData.accumulatedVolume,
      responsibleEngineer: fieldData.responsibleEngineer,
      sampledCylindersCount: fieldData.sampledCylindersCount,
      testLocation: fieldData.testLocation,
    });

    if (!updated) throw new NotFoundError('Muestreo no encontrado');

    if (sampledAt) {
      await concreteSamplingsRepository.resyncReportDates(id, sampledAt);
    }

    const updatedSampling = await this.getById(id);

    await auditLogsService.recordFromContext(audit, {
      action: AuditAction.CONCRETE_SAMPLING_UPDATE,
      entityType: AuditEntityType.CONCRETE_SAMPLING,
      entityId: updatedSampling.id,
      entityLabel: updatedSampling.code,
      summary: `Muestreo actualizado: ${updatedSampling.code}`,
      details: {
        changes: buildFieldChanges(
          samplingAuditSnapshot(beforeSampling),
          samplingAuditSnapshot(updatedSampling),
          SAMPLING_FIELD_LABELS,
        ),
      },
    });

    return updatedSampling;
  }

  async completeReport(
    samplingId: string,
    reportId: string,
    input: UpdateCompressionReportInput,
    userId: string,
    audit?: AuditRequestContext,
  ): Promise<PublicConcreteSampling> {
    const report = await concreteSamplingsRepository.findReportById(samplingId, reportId);
    if (!report) throw new NotFoundError('Reporte de compresión no encontrado');

    const designStrength = Number(report.design_strength);
    const requiredFcPercent = Number(report.required_fc_percent);
    const metrics = computeReportMetrics(
      input.cylinder1Strength,
      designStrength,
      requiredFcPercent,
    );

    const completed = await concreteSamplingsRepository.completeReport(samplingId, reportId, {
      cylinder1Strength: input.cylinder1Strength,
      cylinder2Strength: null,
      averageStrength: metrics.averageStrength,
      compliancePercent: metrics.compliancePercent,
      complies: metrics.complies,
      testedAt: input.testedAt ? new Date(input.testedAt) : new Date(),
      testedBy: userId,
      notes: input.notes,
    });

    if (!completed) throw new NotFoundError('Reporte de compresión no encontrado');

    const sampling = await this.getById(samplingId);
    const reportLabel = getReportLabel(
      completed.age_days,
      completed.report_kind,
      completed.cylinder_number,
    );

    await auditLogsService.recordFromContext(audit, {
      action: AuditAction.COMPRESSION_REPORT_COMPLETE,
      entityType: AuditEntityType.COMPRESSION_REPORT,
      entityId: reportId,
      entityLabel: `${sampling.code} — ${reportLabel}`,
      summary: `Ensayo registrado en ${sampling.code}: ${reportLabel} — ${metrics.complies ? 'Pasa' : 'No pasa'}`,
      details: {
        changes: [
          {
            field: 'loadKg',
            label: 'Carga (kg)',
            before: null,
            after: String(input.cylinder1Strength),
          },
          {
            field: 'strengthKgCm2',
            label: 'Resistencia equivalente (kg/cm²)',
            before: null,
            after: String(metrics.averageStrength),
          },
          {
            field: 'compliancePercent',
            label: '% f\'c logrado',
            before: null,
            after: String(metrics.compliancePercent),
          },
          {
            field: 'complies',
            label: 'Resultado',
            before: null,
            after: metrics.complies ? 'Pasa' : 'No pasa',
          },
        ],
        context: {
          muestreo: sampling.code,
          edadDias: completed.age_days,
          porcentajeRequerido: Number(completed.required_fc_percent),
          cargaMinimaKg: metrics.minimumRequiredLoadKg,
          fcDiseno: designStrength,
        },
      },
    });

    return sampling;
  }

  async softDelete(id: string, audit?: AuditRequestContext): Promise<void> {
    const existing = await concreteSamplingsRepository.findById(id);
    if (!existing) throw new NotFoundError('Muestreo no encontrado');

    const deleted = await concreteSamplingsRepository.softDelete(id);
    if (!deleted) throw new NotFoundError('Muestreo no encontrado');

    await auditLogsService.recordFromContext(audit, {
      action: AuditAction.CONCRETE_SAMPLING_DELETE,
      entityType: AuditEntityType.CONCRETE_SAMPLING,
      entityId: id,
      entityLabel: existing.code,
      summary: `Muestreo eliminado: ${existing.code}`,
      details: {
        context: {
          proyecto: existing.project_name,
        },
      },
    });
  }

  async uploadSlumpPhotos(
    samplingId: string,
    files: UploadedPhotoFile[],
    userId: string,
    audit?: AuditRequestContext,
  ): Promise<PublicSlumpPhoto[]> {
    if (files.length === 0) {
      throw new ValidationError('Debes adjuntar al menos una fotografía de revenimiento', {
        photos: ['Se requiere al menos una fotografía'],
      });
    }

    const sampling = await concreteSamplingsRepository.findById(samplingId);
    if (!sampling) throw new NotFoundError('Muestreo no encontrado');

    const existingCount = await concreteSamplingsRepository.countAttachmentsByKind(
      samplingId,
      ConcreteSamplingAttachmentKind.SLUMP,
    );

    if (existingCount + files.length > MAX_SLUMP_PHOTOS) {
      throw new ValidationError(
        `Puedes registrar hasta ${MAX_SLUMP_PHOTOS} fotografías de revenimiento`,
        { photos: ['Límite de fotografías excedido'] },
      );
    }

    const kind = ConcreteSamplingAttachmentKind.SLUMP;
    const uploadDir = path.join(getSamplingUploadDir(samplingId), buildAttachmentKindPath(kind));
    await fs.mkdir(uploadDir, { recursive: true });

    const records = [];

    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      const extension = resolveAttachmentExtension(file.mimetype);
      const storedName = `${randomUUID()}${extension}`;
      const absolutePath = path.join(uploadDir, storedName);

      await fs.writeFile(absolutePath, file.buffer);

      records.push({
        samplingId,
        kind,
        fileName: storedName,
        originalName: file.originalname.slice(0, 255) || `foto-${index + 1}${extension}`,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        sortOrder: existingCount + index,
        createdBy: userId,
      });
    }

    const created = await concreteSamplingsRepository.createAttachments(records);

    await auditLogsService.recordFromContext(audit, {
      action: AuditAction.SLUMP_PHOTOS_UPLOAD,
      entityType: AuditEntityType.CONCRETE_SAMPLING,
      entityId: samplingId,
      entityLabel: sampling.code,
      summary: `Fotos de revenimiento subidas en ${sampling.code} (${files.length})`,
      details: {
        context: {
          cantidadFotos: files.length,
          nombres: created.map((item) => item.original_name).join(', '),
        },
      },
    });

    return created.map(toPublicSlumpPhoto);
  }

  async getAttachmentFile(
    samplingId: string,
    attachmentId: string,
  ): Promise<{ absolutePath: string; mimeType: string; originalName: string }> {
    const attachment = await concreteSamplingsRepository.findAttachmentById(
      samplingId,
      attachmentId,
    );
    if (!attachment) throw new NotFoundError('Fotografía no encontrada');

    const absolutePath = resolveAttachmentAbsolutePath(
      samplingId,
      attachment.kind,
      attachment.file_name,
    );

    try {
      await fs.access(absolutePath);
    } catch {
      throw new NotFoundError('Archivo de fotografía no encontrado');
    }

    return {
      absolutePath,
      mimeType: attachment.mime_type,
      originalName: attachment.original_name,
    };
  }
}

export const concreteSamplingsService = new ConcreteSamplingsService();
