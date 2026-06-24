import { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/response';
import { auditContextFromRequest } from '../../shared/audit/audit.types';
import { concreteSamplingsService } from './concrete-samplings.service';
import { reportPrintService } from './report-print/report-print.service';
import {
  ConcreteSamplingsListQueryInput,
  NextCodeQueryInput,
  PendingReportsQueryInput,
} from './concrete-samplings.validation';

export class ConcreteSamplingsController {
  async getAll(req: Request, res: Response): Promise<void> {
    const data = await concreteSamplingsService.getAll(
      req.validatedQuery as ConcreteSamplingsListQueryInput,
    );
    sendSuccess(res, data);
  }

  async getActiveProjects(_req: Request, res: Response): Promise<void> {
    const projects = await concreteSamplingsService.getActiveProjects();
    sendSuccess(res, projects);
  }

  async getPendingReports(req: Request, res: Response): Promise<void> {
    const reports = await concreteSamplingsService.getPendingReports(
      req.validatedQuery as PendingReportsQueryInput,
    );
    sendSuccess(res, reports);
  }

  async getNextCode(req: Request, res: Response): Promise<void> {
    const data = await concreteSamplingsService.getNextCode(
      req.validatedQuery as NextCodeQueryInput,
    );
    sendSuccess(res, data);
  }

  async getById(req: Request, res: Response): Promise<void> {
    const sampling = await concreteSamplingsService.getById(String(req.params.id));
    sendSuccess(res, sampling);
  }

  async getReport(req: Request, res: Response): Promise<void> {
    const html = await reportPrintService.buildHtml(String(req.params.id));
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.send(html);
  }

  async create(req: Request, res: Response): Promise<void> {
    const sampling = await concreteSamplingsService.create(
      req.body,
      req.user!.id,
      auditContextFromRequest(req),
    );
    sendSuccess(res, sampling, 201, 'Muestreo registrado correctamente');
  }

  async update(req: Request, res: Response): Promise<void> {
    const sampling = await concreteSamplingsService.update(
      String(req.params.id),
      req.body,
      auditContextFromRequest(req),
    );
    sendSuccess(res, sampling, 200, 'Muestreo actualizado correctamente');
  }

  async completeReport(req: Request, res: Response): Promise<void> {
    const sampling = await concreteSamplingsService.completeReport(
      String(req.params.samplingId),
      String(req.params.reportId),
      req.body,
      req.user!.id,
      auditContextFromRequest(req),
    );
    sendSuccess(res, sampling, 200, 'Ensayo registrado correctamente');
  }

  async softDelete(req: Request, res: Response): Promise<void> {
    await concreteSamplingsService.softDelete(
      String(req.params.id),
      auditContextFromRequest(req),
    );
    sendSuccess(res, null, 200, 'Muestreo eliminado correctamente');
  }

  async uploadSlumpPhotos(req: Request, res: Response): Promise<void> {
    const files = Array.isArray(req.files) ? req.files : [];
    const photos = await concreteSamplingsService.uploadSlumpPhotos(
      String(req.params.id),
      files,
      req.user!.id,
      auditContextFromRequest(req),
    );
    sendSuccess(res, photos, 201, 'Fotografías de revenimiento guardadas correctamente');
  }

  async getAttachmentFile(req: Request, res: Response): Promise<void> {
    const file = await concreteSamplingsService.getAttachmentFile(
      String(req.params.id),
      String(req.params.attachmentId),
    );

    res.setHeader('Content-Type', file.mimeType);
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(file.originalName)}"`,
    );
    res.sendFile(file.absolutePath);
  }
}

export const concreteSamplingsController = new ConcreteSamplingsController();
