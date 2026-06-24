import { z } from 'zod';
import { paginationQuerySchema } from '../../shared/validation/pagination';

const abbreviationSchema = z
  .string()
  .min(1, 'La abreviación es requerida')
  .max(20)
  .regex(/^[A-Za-z0-9]+$/, 'La abreviación solo puede contener letras y números');

export const createSpecimenSchema = z.object({
  description: z.string().min(1, 'La descripción es requerida').max(200),
  abbreviation: abbreviationSchema,
  sortOrder: z.number().int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
});

export const updateSpecimenSchema = z.object({
  description: z.string().min(1).max(200).optional(),
  abbreviation: abbreviationSchema.optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
});

export const specimenIdParamSchema = z.object({
  id: z.string().uuid('ID de espécimen inválido'),
});

export const specimensListQuerySchema = paginationQuerySchema.extend({
  includeInactive: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => value === 'true'),
});

export type CreateSpecimenInput = z.infer<typeof createSpecimenSchema>;
export type UpdateSpecimenInput = z.infer<typeof updateSpecimenSchema>;
export type SpecimensListQueryInput = z.infer<typeof specimensListQuerySchema>;
