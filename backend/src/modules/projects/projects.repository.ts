import { pool } from '../../config/database';
import { SOFT_DELETE_FILTER, SOFT_DELETE_SET } from '../../shared/constants/soft-delete';
import {
  AvailableClientRecord,
  ProjectWithClientRecord,
} from './projects.types';
import { ProjectStatus } from './projects.types';

const PROJECT_SELECT = `
  p.id,
  p.client_id,
  p.name,
  p.abbreviation,
  p.description,
  p.location,
  p.status,
  p.is_active,
  p.created_at,
  p.updated_at,
  c.company_name,
  u.first_name AS client_first_name,
  u.last_name AS client_last_name,
  u.email AS client_email
`;

const PROJECT_JOIN = `
  FROM projects p
  INNER JOIN clients c ON c.id = p.client_id
  INNER JOIN users u ON u.id = c.user_id
  WHERE p.${SOFT_DELETE_FILTER}
    AND c.${SOFT_DELETE_FILTER}
    AND u.${SOFT_DELETE_FILTER}
`;

export class ProjectsRepository {
  async countAll(): Promise<number> {
    const result = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count ${PROJECT_JOIN}`,
    );
    return Number(result.rows[0].count);
  }

  async findAll(limit = 100, offset = 0): Promise<ProjectWithClientRecord[]> {
    const result = await pool.query<ProjectWithClientRecord>(
      `SELECT ${PROJECT_SELECT}
       ${PROJECT_JOIN}
       ORDER BY p.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    );
    return result.rows;
  }

  async findById(id: string): Promise<ProjectWithClientRecord | null> {
    const result = await pool.query<ProjectWithClientRecord>(
      `SELECT ${PROJECT_SELECT}
       ${PROJECT_JOIN}
       AND p.id = $1`,
      [id],
    );
    return result.rows[0] ?? null;
  }

  async findByAbbreviation(
    abbreviation: string,
    excludeId?: string,
  ): Promise<ProjectWithClientRecord | null> {
    const params: unknown[] = [abbreviation.toUpperCase()];
    let excludeClause = '';
    if (excludeId) {
      excludeClause = 'AND p.id <> $2';
      params.push(excludeId);
    }

    const result = await pool.query<ProjectWithClientRecord>(
      `SELECT ${PROJECT_SELECT}
       ${PROJECT_JOIN}
       AND p.abbreviation = $1
       ${excludeClause}`,
      params,
    );
    return result.rows[0] ?? null;
  }

  async findActiveClients(): Promise<AvailableClientRecord[]> {
    const result = await pool.query<AvailableClientRecord>(
      `SELECT c.id, c.company_name, u.first_name, u.last_name
       FROM clients c
       INNER JOIN users u ON u.id = c.user_id
       WHERE c.is_active = TRUE
         AND u.is_active = TRUE
         AND c.${SOFT_DELETE_FILTER}
         AND u.${SOFT_DELETE_FILTER}
       ORDER BY c.company_name ASC`,
    );
    return result.rows;
  }

  async create(data: {
    clientId: string;
    name: string;
    abbreviation: string;
    description?: string | null;
    location?: string | null;
    status: ProjectStatus;
  }): Promise<ProjectWithClientRecord> {
    const result = await pool.query<{ id: string }>(
      `INSERT INTO projects (client_id, name, abbreviation, description, location, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        data.clientId,
        data.name,
        data.abbreviation,
        data.description ?? null,
        data.location ?? null,
        data.status,
      ],
    );

    const project = await this.findById(result.rows[0].id);
    if (!project) throw new Error('No se pudo recuperar el proyecto creado');
    return project;
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      abbreviation: string;
      description: string | null;
      location: string | null;
      status: ProjectStatus;
      isActive: boolean;
    }>,
  ): Promise<ProjectWithClientRecord | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (data.name !== undefined) {
      fields.push(`name = $${idx++}`);
      values.push(data.name);
    }
    if (data.abbreviation !== undefined) {
      fields.push(`abbreviation = $${idx++}`);
      values.push(data.abbreviation);
    }
    if (data.description !== undefined) {
      fields.push(`description = $${idx++}`);
      values.push(data.description);
    }
    if (data.location !== undefined) {
      fields.push(`location = $${idx++}`);
      values.push(data.location);
    }
    if (data.status !== undefined) {
      fields.push(`status = $${idx++}`);
      values.push(data.status);
    }
    if (data.isActive !== undefined) {
      fields.push(`is_active = $${idx++}`);
      values.push(data.isActive);
    }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    await pool.query(
      `UPDATE projects SET ${fields.join(', ')} WHERE id = $${idx} AND ${SOFT_DELETE_FILTER}`,
      values,
    );

    return this.findById(id);
  }

  async softDelete(id: string): Promise<boolean> {
    const result = await pool.query(
      `UPDATE projects SET ${SOFT_DELETE_SET} WHERE id = $1 AND ${SOFT_DELETE_FILTER}`,
      [id],
    );
    return (result.rowCount ?? 0) > 0;
  }
}

export const projectsRepository = new ProjectsRepository();
