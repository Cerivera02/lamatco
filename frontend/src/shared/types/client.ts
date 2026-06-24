export interface Client {
  id: string;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  companyName: string;
  phone: string | null;
  address: string | null;
  taxId: string | null;
  notes: string | null;
  isActive: boolean;
  userIsActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName: string;
  phone?: string;
  address?: string;
  taxId?: string;
  notes?: string;
}

export interface UpdateClientPayload {
  firstName?: string;
  lastName?: string;
  companyName?: string;
  phone?: string | null;
  address?: string | null;
  taxId?: string | null;
  notes?: string | null;
  isActive?: boolean;
  userIsActive?: boolean;
}
