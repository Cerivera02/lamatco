import { clientsRepository } from '../clients/clients.repository';
import { ConflictError, NotFoundError } from '../../shared/errors/AppError';
import {
  buildPaginationMeta,
  PaginatedResult,
  resolvePagination,
} from '../../shared/types/pagination';
import { PaginationQueryInput } from '../../shared/validation/pagination';
import { AuditAction, AuditEntityType, AuditRequestContext } from '../../shared/audit/audit.types';
import { buildFieldChanges } from '../../shared/audit/audit.utils';
import { auditLogsService } from '../audit-logs/audit-logs.service';
import { projectsRepository } from './projects.repository';
import {
  toPublicAvailableClient,
  toPublicProject,
  PublicAvailableClient,
  PublicProject,
} from './projects.types';
import { CreateProjectInput, UpdateProjectInput } from './projects.validation';

const PROJECT_FIELD_LABELS: Record<string, string> = {
  name: 'Nombre',
  abbreviation: 'Abreviación',
  description: 'Descripción',
  location: 'Ubicación',
  status: 'Estado',
  isActive: 'Activo',
};

function projectAuditSnapshot(project: PublicProject) {
  return {
    name: project.name,
    abbreviation: project.abbreviation,
    description: project.description,
    location: project.location,
    status: project.status,
    isActive: project.isActive,
  };
}

export class ProjectsService {
  async getAll(query: PaginationQueryInput): Promise<PaginatedResult<PublicProject>> {
    const { page, limit, offset } = resolvePagination(query);
    const [projects, total] = await Promise.all([
      projectsRepository.findAll(limit, offset),
      projectsRepository.countAll(),
    ]);

    return {
      items: projects.map(toPublicProject),
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  async getById(id: string): Promise<PublicProject> {
    const project = await projectsRepository.findById(id);
    if (!project) throw new NotFoundError('Proyecto no encontrado');
    return toPublicProject(project);
  }

  async getActiveClients(): Promise<PublicAvailableClient[]> {
    const clients = await projectsRepository.findActiveClients();
    return clients.map(toPublicAvailableClient);
  }

  async create(input: CreateProjectInput, audit?: AuditRequestContext): Promise<PublicProject> {
    const client = await clientsRepository.findById(input.clientId);
    if (!client) throw new NotFoundError('Cliente no encontrado');
    if (!client.is_active || !client.user_is_active) {
      throw new ConflictError('El cliente no está activo');
    }

    const duplicateAbbreviation = await projectsRepository.findByAbbreviation(input.abbreviation);
    if (duplicateAbbreviation) {
      throw new ConflictError('Ya existe un proyecto con esa abreviación');
    }

    const project = await projectsRepository.create({
      clientId: input.clientId,
      name: input.name,
      abbreviation: input.abbreviation,
      description: input.description,
      location: input.location,
      status: input.status,
    });

    const publicProject = toPublicProject(project);

    await auditLogsService.recordFromContext(audit, {
      action: AuditAction.PROJECT_CREATE,
      entityType: AuditEntityType.PROJECT,
      entityId: publicProject.id,
      entityLabel: publicProject.name,
      summary: `Proyecto creado: ${publicProject.name}`,
      details: {
        changes: buildFieldChanges({}, projectAuditSnapshot(publicProject), PROJECT_FIELD_LABELS),
        context: {
          cliente: publicProject.client.companyName,
        },
      },
    });

    return publicProject;
  }

  async update(
    id: string,
    input: UpdateProjectInput,
    audit?: AuditRequestContext,
  ): Promise<PublicProject> {
    const existing = await projectsRepository.findById(id);
    if (!existing) throw new NotFoundError('Proyecto no encontrado');

    if (input.abbreviation) {
      const duplicateAbbreviation = await projectsRepository.findByAbbreviation(
        input.abbreviation,
        id,
      );
      if (duplicateAbbreviation) {
        throw new ConflictError('Ya existe un proyecto con esa abreviación');
      }
    }

    const project = await projectsRepository.update(id, input);
    if (!project) throw new NotFoundError('Proyecto no encontrado');

    const publicProject = toPublicProject(project);
    const before = projectAuditSnapshot(toPublicProject(existing));
    const after = projectAuditSnapshot(publicProject);

    await auditLogsService.recordFromContext(audit, {
      action: AuditAction.PROJECT_UPDATE,
      entityType: AuditEntityType.PROJECT,
      entityId: publicProject.id,
      entityLabel: publicProject.name,
      summary: `Proyecto actualizado: ${publicProject.name}`,
      details: { changes: buildFieldChanges(before, after, PROJECT_FIELD_LABELS) },
    });

    return publicProject;
  }
}

export const projectsService = new ProjectsService();
