import { PoolClient } from 'pg';
import { pool } from '../../config/database';
import { SOFT_DELETE_FILTER, SOFT_DELETE_SET } from '../../shared/constants/soft-delete';
import {
  FIELD_DATA_SELECT,
} from './concrete-samplings.field-data';
import {
  ActiveProjectRecord,
  ConcreteCompressionReportRecord,
  ConcreteReportStatus,
  ConcreteSamplingAttachmentKind,
  ConcreteSamplingAttachmentRecord,
  ConcreteSamplingWithProjectRecord,
  PendingReportRecord,
  computeScheduledTestDate,
  formatSamplingCode,
  SamplingReportDefinition,
} from './concrete-samplings.types';

const SAMPLING_SELECT = `
  cs.id,
  cs.project_id,
  cs.specimen_id,
  cs.code,
  cs.report_date,
  cs.sampled_at,
  cs.element,
  cs.design_strength,
  cs.slump_cm,
  cs.temperature_c,
  cs.mix_design,
  cs.notes,
  cs.created_by,
  cs.created_at,
  cs.updated_at,
  ${FIELD_DATA_SELECT},
  p.name AS project_name,
  p.abbreviation AS project_abbreviation,
  c.company_name,
  u.first_name AS client_first_name,
  u.last_name AS client_last_name,
  tech.first_name AS technician_first_name,
  tech.last_name AS technician_last_name,
  spec.description AS specimen_description,
  spec.abbreviation AS specimen_abbreviation
`;

const SAMPLING_JOIN = `
  FROM concrete_samplings cs
  INNER JOIN projects p ON p.id = cs.project_id
  INNER JOIN clients c ON c.id = p.client_id
  INNER JOIN users u ON u.id = c.user_id
  LEFT JOIN users tech ON tech.id = cs.created_by
  LEFT JOIN specimens spec ON spec.id = cs.specimen_id AND spec.is_deleted IS NULL
  WHERE cs.${SOFT_DELETE_FILTER}
    AND p.${SOFT_DELETE_FILTER}
    AND c.${SOFT_DELETE_FILTER}
    AND u.${SOFT_DELETE_FILTER}
`;

const REPORT_SELECT = `
  id,
  sampling_id,
  cylinder_number,
  age_days,
  report_kind,
  scheduled_test_date,
  required_fc_percent,
  cylinder_1_strength,
  cylinder_2_strength,
  average_strength,
  compliance_percent,
  complies,
  tested_at,
  status,
  notes,
  tested_by,
  created_at,
  updated_at
`;

export class ConcreteSamplingsRepository {
  private buildListFilters(projectId?: string): { clause: string; values: unknown[] } {
    if (!projectId) return { clause: '', values: [] };
    return { clause: ' AND cs.project_id = $1', values: [projectId] };
  }

  async countAll(projectId?: string): Promise<number> {
    const { clause, values } = this.buildListFilters(projectId);
    const result = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count ${SAMPLING_JOIN}${clause}`,
      values,
    );
    return Number(result.rows[0].count);
  }

  async findAll(
    limit = 100,
    offset = 0,
    projectId?: string,
  ): Promise<ConcreteSamplingWithProjectRecord[]> {
    const { clause, values } = this.buildListFilters(projectId);
    const limitIdx = values.length + 1;
    const offsetIdx = values.length + 2;

    const result = await pool.query<ConcreteSamplingWithProjectRecord>(
      `SELECT ${SAMPLING_SELECT}
       ${SAMPLING_JOIN}${clause}
       ORDER BY cs.sampled_at DESC, cs.code ASC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      [...values, limit, offset],
    );
    return result.rows;
  }

  async findById(id: string): Promise<ConcreteSamplingWithProjectRecord | null> {
    const result = await pool.query<ConcreteSamplingWithProjectRecord>(
      `SELECT ${SAMPLING_SELECT}
       ${SAMPLING_JOIN}
       AND cs.id = $1`,
      [id],
    );
    return result.rows[0] ?? null;
  }

  async findReportsBySamplingId(samplingId: string): Promise<ConcreteCompressionReportRecord[]> {
    const result = await pool.query<ConcreteCompressionReportRecord>(
      `SELECT ${REPORT_SELECT}
       FROM concrete_compression_reports
       WHERE sampling_id = $1 AND ${SOFT_DELETE_FILTER}
       ORDER BY cylinder_number ASC`,
      [samplingId],
    );
    return result.rows;
  }

  async findReportsBySamplingIds(
    samplingIds: string[],
  ): Promise<Map<string, ConcreteCompressionReportRecord[]>> {
    if (samplingIds.length === 0) return new Map();

    const result = await pool.query<ConcreteCompressionReportRecord>(
      `SELECT ${REPORT_SELECT}
       FROM concrete_compression_reports
       WHERE sampling_id = ANY($1::uuid[]) AND ${SOFT_DELETE_FILTER}
       ORDER BY cylinder_number ASC`,
      [samplingIds],
    );

    const map = new Map<string, ConcreteCompressionReportRecord[]>();
    for (const row of result.rows) {
      const list = map.get(row.sampling_id) ?? [];
      list.push(row);
      map.set(row.sampling_id, list);
    }
    return map;
  }

  async findActiveProjects(): Promise<ActiveProjectRecord[]> {
    const result = await pool.query<ActiveProjectRecord>(
      `SELECT p.id, p.name, p.abbreviation, c.company_name
       FROM projects p
       INNER JOIN clients c ON c.id = p.client_id
       INNER JOIN users u ON u.id = c.user_id
       WHERE p.is_active = TRUE
         AND p.status = 'activo'
         AND c.is_active = TRUE
         AND u.is_active = TRUE
         AND p.${SOFT_DELETE_FILTER}
         AND c.${SOFT_DELETE_FILTER}
         AND u.${SOFT_DELETE_FILTER}
       ORDER BY c.company_name ASC, p.name ASC`,
    );
    return result.rows;
  }

  async findPendingReports(date: string): Promise<PendingReportRecord[]> {
    const result = await pool.query<PendingReportRecord>(
      `SELECT
         r.id,
         r.sampling_id,
         r.age_days,
         r.report_kind,
         r.scheduled_test_date,
         r.cylinder_1_strength,
         r.cylinder_2_strength,
         r.average_strength,
         r.compliance_percent,
         r.complies,
         r.tested_at,
         r.status,
         r.notes,
         r.tested_by,
         r.created_at,
         r.updated_at,
         cs.code AS sampling_code,
         cs.sampled_at,
         cs.element,
         cs.design_strength,
         p.name AS project_name,
         c.company_name
       FROM concrete_compression_reports r
       INNER JOIN concrete_samplings cs ON cs.id = r.sampling_id
       INNER JOIN projects p ON p.id = cs.project_id
       INNER JOIN clients c ON c.id = p.client_id
       WHERE r.status = $1
         AND r.scheduled_test_date <= $2::date
         AND r.${SOFT_DELETE_FILTER}
         AND cs.${SOFT_DELETE_FILTER}
         AND p.${SOFT_DELETE_FILTER}
         AND c.${SOFT_DELETE_FILTER}
       ORDER BY r.scheduled_test_date ASC, cs.code ASC, r.age_days ASC, r.report_kind ASC`,
      [ConcreteReportStatus.PENDIENTE, date],
    );
    return result.rows;
  }

  async getNextSequenceNumber(db: PoolClient, projectId: string): Promise<number> {
    await db.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [
      `concrete_sampling_seq:${projectId}`,
    ]);

    const result = await db.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM concrete_samplings
       WHERE project_id = $1 AND ${SOFT_DELETE_FILTER}`,
      [projectId],
    );

    return Number(result.rows[0].count);
  }

  async previewNextCode(
    projectId: string,
    specimenAbbreviation: string,
    projectAbbreviation: string,
  ): Promise<string> {
    const result = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM concrete_samplings
       WHERE project_id = $1 AND ${SOFT_DELETE_FILTER}`,
      [projectId],
    );
    return formatSamplingCode({
      zeroBasedCount: Number(result.rows[0].count),
      specimenAbbreviation,
      projectAbbreviation,
    });
  }

  async generateNextCode(
    db: PoolClient,
    projectId: string,
    specimenAbbreviation: string,
    projectAbbreviation: string,
  ): Promise<string> {
    const sequence = await this.getNextSequenceNumber(db, projectId);
    return formatSamplingCode({
      zeroBasedCount: sequence,
      specimenAbbreviation,
      projectAbbreviation,
    });
  }

  async createWithReports(
    db: PoolClient,
    data: {
      projectId: string;
      specimenId: string;
      specimenAbbreviation: string;
      projectAbbreviation: string;
      sampledAt: Date;
      element?: string | null;
      designStrength: number;
      slumpCm?: number | null;
      temperatureC?: number | null;
      mixDesign?: string | null;
      notes?: string | null;
      createdBy: string;
      reports: SamplingReportDefinition[];
      concreteSupplier?: string | null;
      remissionNumber?: string | null;
      truckNumber?: string | null;
      plantDepartureAt?: Date | null;
      pourStartAt?: Date | null;
      concreteType?: string | null;
      ambientTemperatureC?: number | null;
      truckVolume?: number | null;
      accumulatedVolume?: number | null;
      responsibleEngineer?: string | null;
      sampledCylindersCount?: number | null;
      testLocation?: string | null;
    },
  ): Promise<string> {
    const code = await this.generateNextCode(
      db,
      data.projectId,
      data.specimenAbbreviation,
      data.projectAbbreviation,
    );

    const samplingResult = await db.query<{ id: string }>(
      `INSERT INTO concrete_samplings (
         project_id, specimen_id, code, report_date, sampled_at, element, design_strength,
         slump_cm, temperature_c, mix_design, notes, created_by,
         concrete_supplier, remission_number, truck_number,
         plant_departure_at, pour_start_at, concrete_type,
         ambient_temperature_c, truck_volume, accumulated_volume,
         responsible_engineer, sampled_cylinders_count, test_location
       )
       VALUES (
         $1, $2, $3, CURRENT_DATE, $4, $5, $6, $7, $8, $9, $10, $11,
         $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23
       )
       RETURNING id`,
      [
        data.projectId,
        data.specimenId,
        code,
        data.sampledAt,
        data.element ?? null,
        data.designStrength,
        data.slumpCm ?? null,
        data.temperatureC ?? null,
        data.mixDesign ?? null,
        data.notes ?? null,
        data.createdBy,
        data.concreteSupplier ?? null,
        data.remissionNumber ?? null,
        data.truckNumber ?? null,
        data.plantDepartureAt ?? null,
        data.pourStartAt ?? data.sampledAt,
        data.concreteType ?? null,
        data.ambientTemperatureC ?? null,
        data.truckVolume ?? null,
        data.accumulatedVolume ?? null,
        data.responsibleEngineer ?? null,
        data.sampledCylindersCount ?? null,
        data.testLocation ?? null,
      ],
    );

    const samplingId = samplingResult.rows[0].id;

    for (const report of data.reports) {
      const scheduledDate = computeScheduledTestDate(data.sampledAt, report.ageDays);
      await db.query(
        `INSERT INTO concrete_compression_reports (
           sampling_id, cylinder_number, age_days, report_kind, scheduled_test_date, required_fc_percent
         )
         VALUES ($1, $2, $3, $4, $5::date, $6)`,
        [
          samplingId,
          report.cylinderNumber,
          report.ageDays,
          report.kind,
          scheduledDate,
          report.requiredFcPercent,
        ],
      );
    }

    return samplingId;
  }

  async update(
    id: string,
    data: Partial<{
      sampledAt: Date;
      element: string | null;
      designStrength: number;
      slumpCm: number | null;
      temperatureC: number | null;
      mixDesign: string | null;
      notes: string | null;
      concreteSupplier: string | null;
      remissionNumber: string | null;
      truckNumber: string | null;
      plantDepartureAt: Date | null;
      pourStartAt: Date | null;
      concreteType: string | null;
      ambientTemperatureC: number | null;
      truckVolume: number | null;
      accumulatedVolume: number | null;
      responsibleEngineer: string | null;
      sampledCylindersCount: number | null;
      testLocation: string | null;
    }>,
  ): Promise<ConcreteSamplingWithProjectRecord | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (data.sampledAt !== undefined) {
      fields.push(`sampled_at = $${idx++}`);
      values.push(data.sampledAt);
    }
    if (data.element !== undefined) {
      fields.push(`element = $${idx++}`);
      values.push(data.element);
    }
    if (data.designStrength !== undefined) {
      fields.push(`design_strength = $${idx++}`);
      values.push(data.designStrength);
    }
    if (data.slumpCm !== undefined) {
      fields.push(`slump_cm = $${idx++}`);
      values.push(data.slumpCm);
    }
    if (data.temperatureC !== undefined) {
      fields.push(`temperature_c = $${idx++}`);
      values.push(data.temperatureC);
    }
    if (data.mixDesign !== undefined) {
      fields.push(`mix_design = $${idx++}`);
      values.push(data.mixDesign);
    }
    if (data.notes !== undefined) {
      fields.push(`notes = $${idx++}`);
      values.push(data.notes);
    }
    if (data.concreteSupplier !== undefined) {
      fields.push(`concrete_supplier = $${idx++}`);
      values.push(data.concreteSupplier);
    }
    if (data.remissionNumber !== undefined) {
      fields.push(`remission_number = $${idx++}`);
      values.push(data.remissionNumber);
    }
    if (data.truckNumber !== undefined) {
      fields.push(`truck_number = $${idx++}`);
      values.push(data.truckNumber);
    }
    if (data.plantDepartureAt !== undefined) {
      fields.push(`plant_departure_at = $${idx++}`);
      values.push(data.plantDepartureAt);
    }
    if (data.pourStartAt !== undefined) {
      fields.push(`pour_start_at = $${idx++}`);
      values.push(data.pourStartAt);
    }
    if (data.concreteType !== undefined) {
      fields.push(`concrete_type = $${idx++}`);
      values.push(data.concreteType);
    }
    if (data.ambientTemperatureC !== undefined) {
      fields.push(`ambient_temperature_c = $${idx++}`);
      values.push(data.ambientTemperatureC);
    }
    if (data.truckVolume !== undefined) {
      fields.push(`truck_volume = $${idx++}`);
      values.push(data.truckVolume);
    }
    if (data.accumulatedVolume !== undefined) {
      fields.push(`accumulated_volume = $${idx++}`);
      values.push(data.accumulatedVolume);
    }
    if (data.responsibleEngineer !== undefined) {
      fields.push(`responsible_engineer = $${idx++}`);
      values.push(data.responsibleEngineer);
    }
    if (data.sampledCylindersCount !== undefined) {
      fields.push(`sampled_cylinders_count = $${idx++}`);
      values.push(data.sampledCylindersCount);
    }
    if (data.testLocation !== undefined) {
      fields.push(`test_location = $${idx++}`);
      values.push(data.testLocation);
    }

    if (fields.length > 0) {
      values.push(id);
      await pool.query(
        `UPDATE concrete_samplings SET ${fields.join(', ')} WHERE id = $${idx} AND ${SOFT_DELETE_FILTER}`,
        values,
      );
    }

    return this.findById(id);
  }

  async resyncReportDates(samplingId: string, sampledAt: Date): Promise<void> {
    const reports = await this.findReportsBySamplingId(samplingId);
    for (const report of reports) {
      if (report.status === ConcreteReportStatus.COMPLETADO) continue;
      const scheduledDate = computeScheduledTestDate(sampledAt, report.age_days);
      await pool.query(
        `UPDATE concrete_compression_reports
         SET scheduled_test_date = $1
         WHERE id = $2 AND ${SOFT_DELETE_FILTER}`,
        [scheduledDate, report.id],
      );
    }
  }

  async findReportById(
    samplingId: string,
    reportId: string,
  ): Promise<(ConcreteCompressionReportRecord & { design_strength: string }) | null> {
    const result = await pool.query<ConcreteCompressionReportRecord & { design_strength: string }>(
      `SELECT
         r.id,
         r.sampling_id,
         r.cylinder_number,
         r.age_days,
         r.report_kind,
         r.scheduled_test_date,
         r.required_fc_percent,
         r.cylinder_1_strength,
         r.cylinder_2_strength,
         r.average_strength,
         r.compliance_percent,
         r.complies,
         r.tested_at,
         r.status,
         r.notes,
         r.tested_by,
         r.created_at,
         r.updated_at,
         cs.design_strength
       FROM concrete_compression_reports r
       INNER JOIN concrete_samplings cs ON cs.id = r.sampling_id
       WHERE r.id = $1
         AND r.sampling_id = $2
         AND r.${SOFT_DELETE_FILTER}
         AND cs.${SOFT_DELETE_FILTER}`,
      [reportId, samplingId],
    );
    return result.rows[0] ?? null;
  }

  async completeReport(
    samplingId: string,
    reportId: string,
    data: {
      cylinder1Strength: number;
      cylinder2Strength: number | null;
      averageStrength: number;
      compliancePercent: number;
      complies: boolean;
      testedAt: Date;
      testedBy: string;
      notes?: string | null;
    },
  ): Promise<ConcreteCompressionReportRecord | null> {
    await pool.query(
      `UPDATE concrete_compression_reports
       SET
         cylinder_1_strength = $1,
         cylinder_2_strength = $2,
         average_strength = $3,
         compliance_percent = $4,
         complies = $5,
         tested_at = $6,
         tested_by = $7,
         notes = $8,
         status = $9
       WHERE id = $10 AND sampling_id = $11 AND ${SOFT_DELETE_FILTER}`,
      [
        data.cylinder1Strength,
        data.cylinder2Strength,
        data.averageStrength,
        data.compliancePercent,
        data.complies,
        data.testedAt,
        data.testedBy,
        data.notes ?? null,
        ConcreteReportStatus.COMPLETADO,
        reportId,
        samplingId,
      ],
    );

    const reports = await this.findReportsBySamplingId(samplingId);
    return reports.find((report) => report.id === reportId) ?? null;
  }

  async countAttachmentsByKind(
    samplingId: string,
    kind: ConcreteSamplingAttachmentKind,
  ): Promise<number> {
    const result = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM concrete_sampling_attachments
       WHERE sampling_id = $1
         AND kind = $2
         AND ${SOFT_DELETE_FILTER}`,
      [samplingId, kind],
    );
    return Number(result.rows[0].count);
  }

  async findAttachmentsBySamplingId(
    samplingId: string,
    kind?: ConcreteSamplingAttachmentKind,
  ): Promise<ConcreteSamplingAttachmentRecord[]> {
    const values: unknown[] = [samplingId];
    let kindClause = '';

    if (kind) {
      values.push(kind);
      kindClause = ` AND kind = $2`;
    }

    const result = await pool.query<ConcreteSamplingAttachmentRecord>(
      `SELECT
         id,
         sampling_id,
         kind,
         file_name,
         original_name,
         mime_type,
         size_bytes,
         sort_order,
         created_by,
         created_at
       FROM concrete_sampling_attachments
       WHERE sampling_id = $1
         AND ${SOFT_DELETE_FILTER}${kindClause}
       ORDER BY sort_order ASC, created_at ASC`,
      values,
    );
    return result.rows;
  }

  async findAttachmentById(
    samplingId: string,
    attachmentId: string,
  ): Promise<ConcreteSamplingAttachmentRecord | null> {
    const result = await pool.query<ConcreteSamplingAttachmentRecord>(
      `SELECT
         id,
         sampling_id,
         kind,
         file_name,
         original_name,
         mime_type,
         size_bytes,
         sort_order,
         created_by,
         created_at
       FROM concrete_sampling_attachments
       WHERE sampling_id = $1
         AND id = $2
         AND ${SOFT_DELETE_FILTER}`,
      [samplingId, attachmentId],
    );
    return result.rows[0] ?? null;
  }

  async createAttachments(
    records: Array<{
      samplingId: string;
      kind: ConcreteSamplingAttachmentKind;
      fileName: string;
      originalName: string;
      mimeType: string;
      sizeBytes: number;
      sortOrder: number;
      createdBy: string;
    }>,
  ): Promise<ConcreteSamplingAttachmentRecord[]> {
    if (records.length === 0) return [];

    const values: unknown[] = [];
    const placeholders = records.map((record, index) => {
      const base = index * 8;
      values.push(
        record.samplingId,
        record.kind,
        record.fileName,
        record.originalName,
        record.mimeType,
        record.sizeBytes,
        record.sortOrder,
        record.createdBy,
      );
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8})`;
    });

    const result = await pool.query<ConcreteSamplingAttachmentRecord>(
      `INSERT INTO concrete_sampling_attachments (
         sampling_id,
         kind,
         file_name,
         original_name,
         mime_type,
         size_bytes,
         sort_order,
         created_by
       )
       VALUES ${placeholders.join(', ')}
       RETURNING
         id,
         sampling_id,
         kind,
         file_name,
         original_name,
         mime_type,
         size_bytes,
         sort_order,
         created_by,
         created_at`,
      values,
    );

    return result.rows;
  }

  async softDelete(id: string): Promise<boolean> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const sampling = await client.query<{ id: string }>(
        `SELECT id FROM concrete_samplings WHERE id = $1 AND ${SOFT_DELETE_FILTER}`,
        [id],
      );
      if (sampling.rows.length === 0) {
        await client.query('ROLLBACK');
        return false;
      }

      await client.query(
        `UPDATE concrete_compression_reports SET ${SOFT_DELETE_SET} WHERE sampling_id = $1 AND ${SOFT_DELETE_FILTER}`,
        [id],
      );
      await client.query(
        `UPDATE concrete_sampling_attachments SET ${SOFT_DELETE_SET} WHERE sampling_id = $1 AND ${SOFT_DELETE_FILTER}`,
        [id],
      );
      await client.query(
        `UPDATE concrete_samplings SET ${SOFT_DELETE_SET} WHERE id = $1 AND ${SOFT_DELETE_FILTER}`,
        [id],
      );

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

export const concreteSamplingsRepository = new ConcreteSamplingsRepository();
