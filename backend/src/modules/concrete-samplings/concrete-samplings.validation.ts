import { z } from 'zod';
import { ConcreteReportKind, MAX_SAMPLING_CYLINDERS, STANDARD_AGE_COMPLIANCE_PERCENT } from './concrete-samplings.types';

const optionalNumber = z.coerce.number().optional().nullable();
const optionalString = z.string().optional().nullable();

const testScheduleItemSchema = z.object({
  ageDays: z.coerce.number().int().min(1).max(3650),
  kind: z.enum([ConcreteReportKind.ENSAYO, ConcreteReportKind.RESERVA]).optional(),
  requiredFcPercent: z.coerce
    .number({ message: 'El porcentaje requerido de f\'c es inválido' })
    .min(1, 'El porcentaje debe ser al menos 1')
    .max(100, 'El porcentaje no puede superar 100')
    .optional(),
});

const fieldDataSchema = {
  concreteSupplier: z.string().max(200).optional().nullable(),
  remissionNumber: z.string().max(100).optional().nullable(),
  truckNumber: z.string().max(50).optional().nullable(),
  plantDepartureAt: z.string().datetime({ message: 'Hora de salida de planta inválida' }).optional().nullable(),
  pourStartAt: z.string().datetime({ message: 'Hora de inicio de colado inválida' }).optional().nullable(),
  concreteType: z.string().max(100).optional().nullable(),
  ambientTemperatureC: optionalNumber,
  truckVolume: optionalNumber,
  accumulatedVolume: optionalNumber,
  responsibleEngineer: z.string().max(200).optional().nullable(),
  sampledCylindersCount: z.coerce.number().int().min(0).max(999).optional().nullable(),
  testLocation: z.string().max(200).optional().nullable(),
};

export const attachmentParamsSchema = z.object({
  id: z.string().uuid('ID de muestreo inválido'),
  attachmentId: z.string().uuid('ID de fotografía inválido'),
});

export const createConcreteSamplingSchema = z.object({
  projectId: z.string().uuid('ID de proyecto inválido'),
  specimenId: z.string().uuid('Espécimen inválido'),
  sampledAt: z.string().datetime({ message: 'Fecha de muestreo inválida' }),
  element: z.string().max(200).optional().nullable(),
  designStrength: z.coerce
    .number({ message: 'La resistencia de diseño es requerida' })
    .positive('La resistencia de diseño debe ser mayor a 0')
    .max(99999.99),
  slumpCm: optionalNumber,
  temperatureC: optionalNumber,
  mixDesign: z.string().max(100).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  testSchedule: z.array(testScheduleItemSchema).min(1).max(MAX_SAMPLING_CYLINDERS),
  ...fieldDataSchema,
}).superRefine((data, ctx) => {
  if (
    data.sampledCylindersCount != null &&
    data.sampledCylindersCount !== data.testSchedule.length
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'El número de cilindros debe coincidir con la programación de ensayos',
      path: ['sampledCylindersCount'],
    });
  }

  data.testSchedule.forEach((item, index) => {
    const hasStandardPercent = STANDARD_AGE_COMPLIANCE_PERCENT[item.ageDays] != null;
    if (!hasStandardPercent && item.requiredFcPercent == null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Indica el % de f'c requerido para la edad de ${item.ageDays} días`,
        path: ['testSchedule', index, 'requiredFcPercent'],
      });
    }
  });
});
export const updateConcreteSamplingSchema = z.object({
  sampledAt: z.string().datetime().optional(),
  element: z.string().max(200).optional().nullable(),
  designStrength: z.coerce.number().positive().max(99999.99).optional(),
  slumpCm: optionalNumber,
  temperatureC: optionalNumber,
  mixDesign: z.string().max(100).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  ...fieldDataSchema,
});

export const updateCompressionReportSchema = z.object({
  cylinder1Strength: z.coerce
    .number({ message: 'La carga del cilindro es requerida' })
    .positive('La carga debe ser mayor a 0'),
  testedAt: z.string().datetime().optional(),
  notes: optionalString,
});
export const concreteSamplingIdParamSchema = z.object({
  id: z.string().uuid('ID de muestreo inválido'),
});

export const reportParamsSchema = z.object({
  samplingId: z.string().uuid('ID de muestreo inválido'),
  reportId: z.string().uuid('ID de reporte inválido'),
});

export const pendingReportsQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (use YYYY-MM-DD)')
    .optional(),
});

export const concreteSamplingsListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  projectId: z.string().uuid().optional(),
});

export const nextCodeQuerySchema = z.object({
  projectId: z.string().uuid('ID de proyecto inválido'),
  specimenId: z.string().uuid('Espécimen inválido'),
});

export type CreateConcreteSamplingInput = z.infer<typeof createConcreteSamplingSchema>;
export type UpdateConcreteSamplingInput = z.infer<typeof updateConcreteSamplingSchema>;
export type UpdateCompressionReportInput = z.infer<typeof updateCompressionReportSchema>;
export type ConcreteSamplingsListQueryInput = z.infer<typeof concreteSamplingsListQuerySchema>;
export type PendingReportsQueryInput = z.infer<typeof pendingReportsQuerySchema>;
export type NextCodeQueryInput = z.infer<typeof nextCodeQuerySchema>;