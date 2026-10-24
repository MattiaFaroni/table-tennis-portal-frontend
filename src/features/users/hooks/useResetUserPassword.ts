import { useMutation } from "@tanstack/react-query";
import { resetUserPassword } from "@/api/users.api";

interface ResetUserPasswordPayload {
  userId: number;
  newPassword: string;
}

export function useResetUserPassword() {
  return useMutation({
    mutationFn: ({ userId, newPassword }: ResetUserPasswordPayload) =>
      resetUserPassword(userId, newPassword),
  });
}
