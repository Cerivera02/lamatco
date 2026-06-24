import { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/response';
import { specimensService } from './specimens.service';
import { SpecimensListQueryInput } from './specimens.validation';

export class SpecimensController {
  async getAll(req: Request, res: Response): Promise<void> {
    const data = await specimensService.getAll(req.validatedQuery as SpecimensListQueryInput);
    sendSuccess(res, data);
  }

  async getActive(_req: Request, res: Response): Promise<void> {
    const data = await specimensService.getActive();
    sendSuccess(res, data);
  }

  async getById(req: Request, res: Response): Promise<void> {
    const data = await specimensService.getById(String(req.params.id));
    sendSuccess(res, data);
  }

  async create(req: Request, res: Response): Promise<void> {
    const data = await specimensService.create(req.body);
    sendSuccess(res, data, 201, 'Espécimen creado correctamente');
  }

  async update(req: Request, res: Response): Promise<void> {
    const data = await specimensService.update(String(req.params.id), req.body);
    sendSuccess(res, data, 200, 'Espécimen actualizado correctamente');
  }

  async delete(req: Request, res: Response): Promise<void> {
    await specimensService.delete(String(req.params.id));
    sendSuccess(res, null, 200, 'Espécimen eliminado correctamente');
  }
}

export const specimensController = new SpecimensController();
