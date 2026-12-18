export interface Vehicle {
  _id: string;
  userId: string;
  vehicleName: string;
  brand: string;
  model: string;
  year?: number;
  color?: string;
  registrationNumber: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface VehiclePayload {
  vehicleName: string;
  brand: string;
  model: string;
  year?: number;
  color?: string;
  registrationNumber: string;
}

export type UpdateVehiclePayload = Partial<VehiclePayload>;
