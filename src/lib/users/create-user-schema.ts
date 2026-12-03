import { z } from "zod";

export const ASSIGNABLE_USER_ROLES = [
  "TENANT_ADMIN",
  "TENANT_STAFF",
  "CUSTOMER",
] as const;

export const createUserSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(
      z
        .email({ message: "Introduce un email válido" })
        .max(320, "El email no puede superar 320 caracteres"),
    ),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(72, "La contraseña no puede superar 72 caracteres"),
  tenantId: z.string().trim().min(1, "Selecciona una empresa para el usuario"),
  role: z.enum(ASSIGNABLE_USER_ROLES, {
    message: "Selecciona un rol base válido",
  }),
  roleId: z.string().trim().optional(),
});

export type CreateUserFormValues = z.infer<typeof createUserSchema>;
