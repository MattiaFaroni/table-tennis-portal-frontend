import { useMutation } from "@tanstack/react-query";
import { changePassword } from "@/api/auth.api";

interface ChangePasswordVariables {
  currentPassword: string;
  newPassword: string;
}

export function useChangePassword() {
  return useMutation({
    mutationFn: ({ currentPassword, newPassword }: ChangePasswordVariables) =>
      changePassword(currentPassword, newPassword),
  });
}
