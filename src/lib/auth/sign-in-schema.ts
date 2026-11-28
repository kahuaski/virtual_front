import { z } from "zod";

export const signInSchema = z.object({
  email: z
    .email({ message: "Introduce un email válido" })
    .max(320, "El email no puede superar 320 caracteres"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(72, "La contraseña no puede superar 72 caracteres"),
});

export type SignInFormValues = z.infer<typeof signInSchema>;
