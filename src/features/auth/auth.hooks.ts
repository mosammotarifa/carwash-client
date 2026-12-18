import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "./auth.api";
import type {
  ChangePasswordPayload,
  CreateBranchAccountPayload,
  UpdateProfilePayload,
} from "@/types";

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => authApi.updateProfile(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["auth", "profile"] });
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) =>
      authApi.changePassword(payload),
  });
}

export function useCreateBranchAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBranchAccountPayload) =>
      authApi.createBranchAccount(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customers"] });
      qc.invalidateQueries({ queryKey: ["branches"] });
    },
  });
}
