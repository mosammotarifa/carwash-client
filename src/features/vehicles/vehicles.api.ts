import apiClient from "@/lib/axios";
import type {
  ApiResponse,
  UpdateVehiclePayload,
  Vehicle,
  VehiclePayload,
} from "@/types";

export const vehiclesApi = {
  getMy: async (): Promise<ApiResponse<Vehicle[]>> => {
    const { data } = await apiClient.get<ApiResponse<Vehicle[]>>("/vehicles/my");
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<Vehicle>> => {
    const { data } = await apiClient.get<ApiResponse<Vehicle>>(`/vehicles/${id}`);
    return data;
  },

  create: async (payload: VehiclePayload): Promise<ApiResponse<Vehicle>> => {
    const { data } = await apiClient.post<ApiResponse<Vehicle>>("/vehicles", payload);
    return data;
  },

  update: async (
    id: string,
    payload: UpdateVehiclePayload,
  ): Promise<ApiResponse<Vehicle>> => {
    const { data } = await apiClient.patch<ApiResponse<Vehicle>>(
      `/vehicles/${id}`,
      payload,
    );
    return data;
  },

  remove: async (id: string): Promise<ApiResponse<unknown>> => {
    const { data } = await apiClient.delete<ApiResponse<unknown>>(`/vehicles/${id}`);
    return data;
  },
};
