import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../../config/env';
import { UnauthorizedError, ValidationError } from '../../shared/errors/AppError';
import { JwtPayload, UserRole } from '../../shared/types';
import { AuditAction, AuditEntityType } from '../../shared/audit/audit.types';
import { usersRepository } from '../users/users.repository';
import { toPublicUser, PublicUser } from '../users/users.types';
import { refreshTokensRepository } from './auth.repository';
import { LoginInput, ChangePasswordInput } from './auth.validation';
import { auditLogsService } from '../audit-logs/audit-logs.service';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface AuthResponse {
  user: PublicUser;
  tokens: AuthTokens;
}

function parseDurationToMs(duration: string): number {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000;

  const value = parseInt(match[1], 10);
  const unit = match[2];

  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
}

export class AuthService {
  private generateAccessToken(payload: JwtPayload): string {
    const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
    return jwt.sign(payload, env.JWT_SECRET, options);
  }

  private generateRefreshToken(): string {
    return crypto.randomBytes(64).toString('hex');
  }

  private async createTokens(user: { id: string; email: string; role: UserRole }): Promise<AuthTokens> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken();
    const expiresAt = new Date(Date.now() + parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN));

    await refreshTokensRepository.create(user.id, refreshToken, expiresAt);

    return {
      accessToken,
      refreshToken,
      expiresIn: env.JWT_EXPIRES_IN,
    };
  }

  async login(
    input: LoginInput,
    meta?: { ipAddress?: string; userAgent?: string },
  ): Promise<AuthResponse> {
    const user = await usersRepository.findByEmail(input.email);

    if (!user || !user.is_active) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    const isValidPassword = await bcrypt.compare(input.password, user.password_hash);
    if (!isValidPassword) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    const tokens = await this.createTokens(user);

    await auditLogsService.record({
      actor: { id: user.id, email: user.email, role: user.role },
      actorName: `${user.first_name} ${user.last_name}`,
      action: AuditAction.LOGIN,
      entityType: AuditEntityType.SESSION,
      entityId: user.id,
      entityLabel: user.email,
      summary: `Inicio de sesión de ${user.first_name} ${user.last_name} (${user.email})`,
      details: {
        context: {
          role: user.role,
        },
      },
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
    });

    return {
      user: toPublicUser(user),
      tokens,
    };
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const storedToken = await refreshTokensRepository.findValid(refreshToken);
    if (!storedToken) {
      throw new UnauthorizedError('Refresh token inválido o expirado');
    }

    const user = await usersRepository.findById(storedToken.user_id);
    if (!user || !user.is_active) {
      throw new UnauthorizedError('Usuario no disponible');
    }

    await refreshTokensRepository.revoke(refreshToken);
    return this.createTokens(user);
  }

  async logout(refreshToken: string): Promise<void> {
    await refreshTokensRepository.revoke(refreshToken);
  }

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await usersRepository.findById(userId);
    if (!user) throw new UnauthorizedError('Usuario no encontrado');
    return toPublicUser(user);
  }

  async changePassword(
    userId: string,
    input: ChangePasswordInput,
    meta?: { ipAddress?: string; userAgent?: string },
  ): Promise<AuthResponse> {
    const user = await usersRepository.findById(userId);
    if (!user || !user.is_active) {
      throw new UnauthorizedError('Usuario no disponible');
    }

    const isValidPassword = await bcrypt.compare(input.currentPassword, user.password_hash);
    if (!isValidPassword) {
      throw new UnauthorizedError('La contraseña actual es incorrecta');
    }

    if (!user.must_change_password && input.currentPassword === input.newPassword) {
      throw new ValidationError('La nueva contraseña debe ser diferente a la actual');
    }

    const passwordHash = await bcrypt.hash(input.newPassword, 12);
    const updatedUser = await usersRepository.updatePassword(userId, passwordHash);
    if (!updatedUser) {
      throw new UnauthorizedError('No se pudo actualizar la contraseña');
    }

    await refreshTokensRepository.revokeAllForUser(userId);
    const tokens = await this.createTokens(updatedUser);

    await auditLogsService.record({
      actor: { id: updatedUser.id, email: updatedUser.email, role: updatedUser.role },
      actorName: `${updatedUser.first_name} ${updatedUser.last_name}`,
      action: AuditAction.CHANGE_PASSWORD,
      entityType: AuditEntityType.USER,
      entityId: updatedUser.id,
      entityLabel: updatedUser.email,
      summary: `Cambio de contraseña de ${updatedUser.first_name} ${updatedUser.last_name}`,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
    });

    return {
      user: toPublicUser(updatedUser),
      tokens,
    };
  }
}

export const authService = new AuthService();
