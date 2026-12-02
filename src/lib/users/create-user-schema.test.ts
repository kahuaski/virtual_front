import { describe, expect, it } from "vitest";
import { createUserSchema } from "@/lib/users/create-user-schema";

describe("createUserSchema", () => {
  it("valida y normaliza un payload válido de creación de usuario", () => {
    const result = createUserSchema.safeParse({
      email: "  Nuevo@Llmatiba.com ",
      password: "Password123!",
      tenantId: "tenant-1",
      role: "TENANT_STAFF",
      roleId: "role-custom-1",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("nuevo@llmatiba.com");
      expect(result.data.roleId).toBe("role-custom-1");
    }
  });

  it("rechaza email inválido, contraseña corta y tenant vacío", () => {
    const result = createUserSchema.safeParse({
      email: "correo-invalido",
      password: "123",
      tenantId: "",
      role: "TENANT_STAFF",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path[0]);
      expect(paths).toContain("email");
      expect(paths).toContain("password");
      expect(paths).toContain("tenantId");
    }
  });
});
