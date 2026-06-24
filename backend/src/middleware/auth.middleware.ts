import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ForbiddenError, UnauthorizedError } from '../shared/errors/AppError';
import {
  AuthenticatedUser,
  JwtPayload,
  TechnicianSpecialty,
  UserRole,
} from '../shared/types';
import { usersRepository } from '../modules/users/users.repository';
import { parseTechnicianSpecialties } from '../modules/users/users.types';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    next(new UnauthorizedError('Token de acceso requerido'));
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch {
    next(new UnauthorizedError('Token inválido o expirado'));
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ForbiddenError('No tienes permisos para realizar esta acción'));
      return;
    }

    next();
  };
}

export async function ensurePasswordChanged(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }

    const user = await usersRepository.findById(req.user.id);
    if (!user || !user.is_active) {
      next(new UnauthorizedError('Usuario no disponible'));
      return;
    }

    if (user.must_change_password) {
      next(new ForbiddenError('Debes cambiar tu contraseña antes de continuar'));
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
}

export function authorizeTechnicianSpecialty(...allowedSpecialties: TechnicianSpecialty[]) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        next(new UnauthorizedError());
        return;
      }

      if (req.user.role === UserRole.ADMINISTRADOR) {
        next();
        return;
      }

      if (req.user.role !== UserRole.TECNICO) {
        next(new ForbiddenError('No tienes permisos para realizar esta acción'));
        return;
      }

      const user = await usersRepository.findById(req.user.id);
      if (!user || !user.is_active) {
        next(new UnauthorizedError('Usuario no disponible'));
        return;
      }

      const specialties = parseTechnicianSpecialties(user.technician_specialties);
      const hasSpecialty = specialties.some((specialty) => allowedSpecialties.includes(specialty));

      if (!hasSpecialty) {
        next(new ForbiddenError('No tienes permisos para realizar esta acción'));
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
