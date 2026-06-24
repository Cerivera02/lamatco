import { ConflictError, NotFoundError } from '../../shared/errors/AppError';
import {
  buildPaginationMeta,
  PaginatedResult,
  resolvePagination,
} from '../../shared/types/pagination';
import { specimensRepository } from './specimens.repository';
import { PublicSpecimen, toPublicSpecimen } from './specimens.types';
import {
  CreateSpecimenInput,
  SpecimensListQueryInput,
  UpdateSpecimenInput,
} from './specimens.validation';

export class SpecimensService {
  async getAll(query: SpecimensListQueryInput): Promise<PaginatedResult<PublicSpecimen>> {
    const includeInactive = query.includeInactive ?? true;
    const { page, limit, offset } = resolvePagination(query);
    const [rows, total] = await Promise.all([
      specimensRepository.findAll(limit, offset, includeInactive),
      specimensRepository.countAll(includeInactive),
    ]);

    return {
      items: rows.map(toPublicSpecimen),
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  async getActive(): Promise<PublicSpecimen[]> {
    const rows = await specimensRepository.findAllActive();
    return rows.map(toPublicSpecimen);
  }

  async getById(id: string): Promise<PublicSpecimen> {
    const row = await specimensRepository.findById(id);
    if (!row) throw new NotFoundError('Espécimen no encontrado');
    return toPublicSpecimen(row);
  }

  async getActiveById(id: string): Promise<PublicSpecimen> {
    const row = await specimensRepository.findActiveById(id);
    if (!row) throw new NotFoundError('Espécimen no encontrado o inactivo');
    return toPublicSpecimen(row);
  }

  async create(input: CreateSpecimenInput): Promise<PublicSpecimen> {
    const duplicate = await specimensRepository.findByAbbreviation(input.abbreviation);
    if (duplicate) {
      throw new ConflictError('Ya existe un espécimen con esa abreviación');
    }

    const created = await specimensRepository.create({
      description: input.description,
      abbreviation: input.abbreviation,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    });
    return toPublicSpecimen(created);
  }

  async update(id: string, input: UpdateSpecimenInput): Promise<PublicSpecimen> {
    const existing = await specimensRepository.findById(id);
    if (!existing) throw new NotFoundError('Espécimen no encontrado');

    if (input.abbreviation) {
      const duplicate = await specimensRepository.findByAbbreviation(input.abbreviation, id);
      if (duplicate) {
        throw new ConflictError('Ya existe un espécimen con esa abreviación');
      }
    }

    const updated = await specimensRepository.update(id, {
      description: input.description,
      abbreviation: input.abbreviation,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    });
    if (!updated) throw new NotFoundError('Espécimen no encontrado');
    return toPublicSpecimen(updated);
  }

  async delete(id: string): Promise<void> {
    const deleted = await specimensRepository.softDelete(id);
    if (!deleted) throw new NotFoundError('Espécimen no encontrado');
  }
}

export const specimensService = new SpecimensService();
