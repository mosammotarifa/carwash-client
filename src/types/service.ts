export interface Service {
  _id: string;
  name: string;
  slug?: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  image: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServicesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  isActive?: "true" | "false";
  includeInactive?: "true" | "false";
}

export interface CreateServicePayload {
  name: string;
  slug?: string;
  description: string;
  price: number;
  duration?: number;
  category?: string;
  image?: string;
  isActive?: boolean;
}

export type UpdateServicePayload = Partial<CreateServicePayload>;
