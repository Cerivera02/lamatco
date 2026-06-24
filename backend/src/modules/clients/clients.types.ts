export interface ClientRecord {
  id: string;
  user_id: string;
  company_name: string;
  phone: string | null;
  address: string | null;
  tax_id: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ClientWithUserRecord extends ClientRecord {
  email: string;
  first_name: string;
  last_name: string;
  user_is_active: boolean;
}

export interface PublicClient {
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
  createdAt: Date;
  updatedAt: Date;
}

export function toPublicClient(row: ClientWithUserRecord): PublicClient {
  return {
    id: row.id,
    userId: row.user_id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    companyName: row.company_name,
    phone: row.phone,
    address: row.address,
    taxId: row.tax_id,
    notes: row.notes,
    isActive: row.is_active,
    userIsActive: row.user_is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
