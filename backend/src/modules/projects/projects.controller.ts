import { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/response';
import { auditContextFromRequest } from '../../shared/audit/audit.types';
import { PaginationQueryInput } from '../../shared/validation/pagination';
import { projectsService } from './projects.service';

export class ProjectsController {
  async getAll(req: Request, res: Response): Promise<void> {
    const projects = await projectsService.getAll(req.validatedQuery as PaginationQueryInput);
    sendSuccess(res, projects);
  }

  async getActiveClients(_req: Request, res: Response): Promise<void> {
    const clients = await projectsService.getActiveClients();
    sendSuccess(res, clients);
  }

  async getById(req: Request, res: Response): Promise<void> {
    const project = await projectsService.getById(String(req.params.id));
    sendSuccess(res, project);
  }

  async create(req: Request, res: Response): Promise<void> {
    const project = await projectsService.create(req.body, auditContextFromRequest(req));
    sendSuccess(res, project, 201, 'Proyecto creado correctamente');
  }

  async update(req: Request, res: Response): Promise<void> {
    const project = await projectsService.update(
      String(req.params.id),
      req.body,
      auditContextFromRequest(req),
    );
    sendSuccess(res, project, 200, 'Proyecto actualizado correctamente');
  }
}

export const projectsController = new ProjectsController();
