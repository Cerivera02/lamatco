import { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/response';
import { auditContextFromRequest } from '../../shared/audit/audit.types';
import { PaginationQueryInput } from '../../shared/validation/pagination';
import { clientsService } from './clients.service';

export class ClientsController {
  async getAll(req: Request, res: Response): Promise<void> {
    const clients = await clientsService.getAll(req.validatedQuery as PaginationQueryInput);
    sendSuccess(res, clients);
  }

  async getById(req: Request, res: Response): Promise<void> {
    const client = await clientsService.getById(String(req.params.id));
    sendSuccess(res, client);
  }

  async create(req: Request, res: Response): Promise<void> {
    const client = await clientsService.create(req.body, auditContextFromRequest(req));
    sendSuccess(res, client, 201, 'Cliente registrado correctamente');
  }

  async update(req: Request, res: Response): Promise<void> {
    const client = await clientsService.update(
      String(req.params.id),
      req.body,
      auditContextFromRequest(req),
    );
    sendSuccess(res, client, 200, 'Cliente actualizado correctamente');
  }
}

export const clientsController = new ClientsController();
