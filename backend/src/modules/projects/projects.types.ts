export enum ProjectStatus {
  ACTIVO = 'activo',
  PAUSADO = 'pausado',
  FINALIZADO = 'finalizado',
}

export interface ProjectRecord {
  id: string;
  client_id: string;
  name: string;
  abbreviation: string;
  description: string | null;
  location: string | null;
  status: ProjectStatus;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ProjectWithClientRecord extends ProjectRecord {
  company_name: string;
  client_first_name: string;
  client_last_name: string;
  client_email: string;
}

export interface AvailableClientRecord {
  id: string;
  company_name: string;
  first_name: string;
  last_name: string;
}

export interface PublicProject {
  id: string;
  clientId: string;
  name: string;
  abbreviation: string;
  description: string | null;
  location: string | null;
  status: ProjectStatus;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  client: {
    companyName: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface PublicAvailableClient {
  id: string;
  companyName: string;
  firstName: string;
  lastName: string;
}

export function toPublicProject(row: ProjectWithClientRecord): PublicProject {
  return {
    id: row.id,
    clientId: row.client_id,
    name: row.name,
    abbreviation: row.abbreviation,
    description: row.description,
    location: row.location,
    status: row.status,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    client: {
      companyName: row.company_name,
      firstName: row.client_first_name,
      lastName: row.client_last_name,
      email: row.client_email,
    },
  };
}

export function toPublicAvailableClient(row: AvailableClientRecord): PublicAvailableClient {
  return {
    id: row.id,
    companyName: row.company_name,
    firstName: row.first_name,
    lastName: row.last_name,
  };
}
