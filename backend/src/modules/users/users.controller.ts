import { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/response';
import { auditContextFromRequest } from '../../shared/audit/audit.types';
import { usersService } from './users.service';
import { UsersListQueryInput } from './users.validation';

export class UsersController {
  async getAll(req: Request, res: Response): Promise<void> {
    const users = await usersService.getAll(req.validatedQuery as UsersListQueryInput);
    sendSuccess(res, users);
  }

  async getById(req: Request, res: Response): Promise<void> {
    const user = await usersService.getById(String(req.params.id));
    sendSuccess(res, user);
  }

  async create(req: Request, res: Response): Promise<void> {
    const user = await usersService.create(req.body, auditContextFromRequest(req));
    sendSuccess(res, user, 201, 'Usuario creado correctamente');
  }

  async update(req: Request, res: Response): Promise<void> {
    const user = await usersService.update(
      String(req.params.id),
      req.body,
      auditContextFromRequest(req),
    );
    sendSuccess(res, user, 200, 'Usuario actualizado correctamente');
  }

  async resetPassword(req: Request, res: Response): Promise<void> {
    const user = await usersService.resetPassword(
      String(req.params.id),
      req.body,
      auditContextFromRequest(req),
    );
    sendSuccess(res, user, 200, 'Contraseña restablecida correctamente');
  }
}

export const usersController = new UsersController();
