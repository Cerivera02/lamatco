import { z } from 'zod';
import { TechnicianSpecialty, UserRole } from '../../shared/types';
import { paginationQuerySchema } from '../../shared/validation/pagination';

const technicianSpecialtiesSchema = z
  .array(z.nativeEnum(TechnicianSpecialty))
  .max(2, 'Solo puedes asignar campo y laboratorio');

function validateTechnicianSpecialties(
  role: UserRole | undefined,
  specialties: TechnicianSpecialty[] | undefined,
  ctx: z.RefinementCtx,
  pathPrefix: 'technicianSpecialties' = 'technicianSpecialties',
) {
  if (role === UserRole.TECNICO) {
    if (!specialties || specialties.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Selecciona al menos un tipo de técnico',
        path: [pathPrefix],
      });
      return;
    }

    if (new Set(specialties).size !== specialties.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'No repitas el mismo tipo de técnico',
        path: [pathPrefix],
      });
    }
    return;
  }

  if (specialties && specialties.length > 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Solo los técnicos pueden tener tipos asignados',
      path: [pathPrefix],
    });
  }
}

export const usersListQuerySchema = paginationQuerySchema.extend({
  role: z.nativeEnum(UserRole).optional(),
});

export const createUserSchema = z
  .object({
    email: z.string().email('Email inválido'),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
    firstName: z.string().min(1, 'El nombre es requerido').max(100),
    lastName: z.string().min(1, 'El apellido es requerido').max(100),
    role: z.nativeEnum(UserRole).default(UserRole.CLIENTE),
    technicianSpecialties: technicianSpecialtiesSchema.optional(),
  })
  .superRefine((data, ctx) => {
    validateTechnicianSpecialties(data.role, data.technicianSpecialties, ctx);
  });

export const updateUserSchema = z
  .object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    role: z.nativeEnum(UserRole).optional(),
    isActive: z.boolean().optional(),
    technicianSpecialties: technicianSpecialtiesSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.technicianSpecialties !== undefined) {
      validateTechnicianSpecialties(UserRole.TECNICO, data.technicianSpecialties, ctx);
    }
  });

export const userIdParamSchema = z.object({
  id: z.string().uuid('ID de usuario inválido'),
});

export const resetUserPasswordSchema = z.object({
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
});

export type UsersListQueryInput = z.infer<typeof usersListQuerySchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ResetUserPasswordInput = z.infer<typeof resetUserPasswordSchema>;
