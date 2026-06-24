import { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/response';
import { auditLogsService } from './audit-logs.service';
import { AuditLogsListQueryInput } from './audit-logs.validation';

export class AuditLogsController {
  async getAll(req: Request, res: Response): Promise<void> {
    const data = await auditLogsService.getAll(req.validatedQuery as AuditLogsListQueryInput);
    sendSuccess(res, data);
  }

  async getById(req: Request, res: Response): Promise<void> {
    const log = await auditLogsService.getById(String(req.params.id));
    sendSuccess(res, log);
  }
}

export const auditLogsController = new AuditLogsController();
