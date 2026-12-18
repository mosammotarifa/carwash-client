import { UserRole } from "@/constants";

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  branchId?: string | null;
  isActive?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface LoginResponseData {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  branchId: string | null;
  token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface CreateBranchAccountPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  branchId?: string;
}

export interface UsersQueryParams {
  page?: number;
  limit?: number;
  role?: UserRole;
  isActive?: "true" | "false";
  search?: string;
}
