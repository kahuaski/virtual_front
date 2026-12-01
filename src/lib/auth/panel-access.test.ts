import { describe, expect, it } from "vitest";
import { canAccessAdminPanel } from "@/lib/auth/panel-access";
import { createUser } from "@/test/factories";

describe("canAccessAdminPanel", () => {
  it("rechaza null y cuentas CUSTOMER", () => {
    expect(canAccessAdminPanel(null)).toBe(false);
    expect(canAccessAdminPanel(createUser({ role: "CUSTOMER" }))).toBe(false);
  });

  it("permite acceso a roles administrativos", () => {
    expect(canAccessAdminPanel(createUser({ role: "SUPER_ADMIN" }))).toBe(true);
    expect(canAccessAdminPanel(createUser({ role: "TENANT_ADMIN" }))).toBe(
      true,
    );
    expect(canAccessAdminPanel(createUser({ role: "TENANT_STAFF" }))).toBe(
      true,
    );
  });
});
