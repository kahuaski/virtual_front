import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/auth/redirect";
import { signInSchema } from "@/lib/auth/sign-in-schema";

describe("safeNextPath", () => {
  it("devuelve /dashboard cuando next no es válido o es peligroso", () => {
    expect(safeNextPath(undefined)).toBe("/dashboard");
    expect(safeNextPath("")).toBe("/dashboard");
    expect(safeNextPath("https://evil.test")).toBe("/dashboard");
    expect(safeNextPath("//evil.test/path")).toBe("/dashboard");
    expect(safeNextPath("/sign-in")).toBe("/dashboard");
    expect(safeNextPath("/sign-in?next=/catalog")).toBe("/dashboard");
  });

  it("permite rutas internas seguras", () => {
    expect(safeNextPath("/catalog")).toBe("/catalog");
    expect(safeNextPath("/dashboard?tab=overview")).toBe(
      "/dashboard?tab=overview",
    );
  });
});

describe("signInSchema", () => {
  it("acepta credenciales válidas", () => {
    const result = signInSchema.safeParse({
      email: "user@llmatiba.com",
      password: "password123",
    });

    expect(result.success).toBe(true);
  });

  it("rechaza email inválido y contraseña corta", () => {
    const result = signInSchema.safeParse({
      email: "no-es-email",
      password: "123",
    });

    expect(result.success).toBe(false);
  });
});
