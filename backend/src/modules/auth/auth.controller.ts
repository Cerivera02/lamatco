import { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/response';
import { auditContextFromRequest } from '../../shared/audit/audit.types';
import { authService } from './auth.service';

export class AuthController {
  async login(req: Request, res: Response): Promise<void> {
    const { ipAddress, userAgent } = auditContextFromRequest(req);
    const result = await authService.login(req.body, { ipAddress, userAgent });
    sendSuccess(res, result, 200, 'Inicio de sesión exitoso');
  }

  async refresh(req: Request, res: Response): Promise<void> {
    const tokens = await authService.refresh(req.body.refreshToken);
    sendSuccess(res, tokens, 200, 'Token renovado correctamente');
  }

  async logout(req: Request, res: Response): Promise<void> {
    await authService.logout(req.body.refreshToken);
    sendSuccess(res, null, 200, 'Sesión cerrada correctamente');
  }

  async me(req: Request, res: Response): Promise<void> {
    const user = await authService.getProfile(req.user!.id);
    sendSuccess(res, user);
  }

  async changePassword(req: Request, res: Response): Promise<void> {
    const context = auditContextFromRequest(req);
    const result = await authService.changePassword(req.user!.id, req.body, {
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });
    sendSuccess(res, result, 200, 'Contraseña actualizada correctamente');
  }
}

export const authController = new AuthController();
