import { z } from 'zod';
import { ProjectStatus } from './projects.types';

const projectAbbreviationSchema = z
  .string()
  .min(1, 'La abreviación es requerida')
  .max(20)
  .regex(/^[A-Za-z0-9]+$/, 'La abreviación solo puede contener letras y números')
  .transform((value) => value.trim().toUpperCase());

export const createProjectSchema = z.object({
  clientId: z.string().uuid('ID de cliente inválido'),
  name: z.string().min(1, 'El nombre del proyecto es requerido').max(200),
  abbreviation: projectAbbreviationSchema,
  description: z.string().max(2000).optional().nullable(),
  location: z.string().max(255).optional().nullable(),
  status: z.nativeEnum(ProjectStatus).default(ProjectStatus.ACTIVO),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  abbreviation: projectAbbreviationSchema.optional(),
  description: z.string().max(2000).optional().nullable(),
  location: z.string().max(255).optional().nullable(),
  status: z.nativeEnum(ProjectStatus).optional(),
  isActive: z.boolean().optional(),
});

export const projectIdParamSchema = z.object({
  id: z.string().uuid('ID de proyecto inválido'),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
