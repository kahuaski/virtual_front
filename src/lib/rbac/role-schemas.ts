import { z } from "zod";

export const createRbacRoleSchema = z.object({
  tenantId: z.string().trim().optional(),
  code: z
    .string()
    .trim()
    .min(2, "El código debe tener al menos 2 caracteres")
    .max(64, "El código no puede superar 64 caracteres"),
  name: z
    .string()
    .trim()
    .min(1, "El nombre del rol es obligatorio")
    .max(120, "El nombre no puede superar 120 caracteres"),
  description: z
    .string()
    .trim()
    .max(500, "La descripción no puede superar 500 caracteres")
    .optional(),
});

export type CreateRbacRoleFormValues = z.infer<typeof createRbacRoleSchema>;

export const createRbacActionSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "El código de acción debe tener al menos 2 caracteres")
    .max(64, "El código no puede superar 64 caracteres"),
  name: z
    .string()
    .trim()
    .min(1, "El nombre de la acción es obligatorio")
    .max(120, "El nombre no puede superar 120 caracteres"),
  description: z
    .string()
    .trim()
    .max(500, "La descripción no puede superar 500 caracteres")
    .optional(),
});

export type CreateRbacActionFormValues = z.infer<typeof createRbacActionSchema>;

export const createRbacPermissionSchema = z.object({
  resource: z
    .string()
    .trim()
    .min(2, "El recurso debe tener al menos 2 caracteres")
    .max(64, "El recurso no puede superar 64 caracteres"),
  actionId: z.string().trim().min(1, "Selecciona una acción"),
  name: z
    .string()
    .trim()
    .min(1, "El nombre del permiso es obligatorio")
    .max(120, "El nombre no puede superar 120 caracteres"),
  description: z
    .string()
    .trim()
    .max(500, "La descripción no puede superar 500 caracteres")
    .optional(),
});

export type CreateRbacPermissionFormValues = z.infer<
  typeof createRbacPermissionSchema
>;
