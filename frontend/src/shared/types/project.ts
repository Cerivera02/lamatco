export enum ProjectStatus {
  ACTIVO = 'activo',
  PAUSADO = 'pausado',
  FINALIZADO = 'finalizado',
}

export interface Project {
  id: string;
  clientId: string;
  name: string;
  abbreviation: string;
  description: string | null;
  location: string | null;
  status: ProjectStatus;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  client: {
    companyName: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface AvailableClient {
  id: string;
  companyName: string;
  firstName: string;
  lastName: string;
}

export interface CreateProjectPayload {
  clientId: string;
  name: string;
  abbreviation: string;
  description?: string;
  location?: string;
  status?: ProjectStatus;
}

export interface UpdateProjectPayload {
  name: string;
  abbreviation: string;
  description?: string;
  location?: string;
  status: ProjectStatus;
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  [ProjectStatus.ACTIVO]: 'Activo',
  [ProjectStatus.PAUSADO]: 'Pausado',
  [ProjectStatus.FINALIZADO]: 'Finalizado',
};

export const PROJECT_STATUS_OPTIONS = Object.entries(PROJECT_STATUS_LABELS).map(
  ([value, label]) => ({ value: value as ProjectStatus, label }),
);
