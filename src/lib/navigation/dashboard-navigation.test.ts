import { describe, expect, it } from "vitest";
import {
  dashboardNavItems,
  getAuthorizedNavItems,
  isNavLinkActive,
} from "@/lib/navigation/dashboard-navigation";

describe("dashboard-navigation", () => {
  it("filtra los enlaces según los permisos activos", () => {
    const withoutCatalog = getAuthorizedNavItems(
      dashboardNavItems,
      () => false,
    );
    const withCatalog = getAuthorizedNavItems(
      dashboardNavItems,
      (permission) => permission === "catalog:read",
    );

    expect(withoutCatalog.map((item) => item.href)).toEqual(["/dashboard"]);
    expect(withCatalog.map((item) => item.href)).toEqual([
      "/dashboard",
      "/catalog",
    ]);
  });

  it("detecta ruta activa exacta y en subrutas", () => {
    expect(isNavLinkActive("/catalog", "/catalog")).toBe(true);
    expect(isNavLinkActive("/catalog/123", "/catalog")).toBe(true);
    expect(isNavLinkActive("/catalog-extra", "/catalog")).toBe(false);
    expect(isNavLinkActive("/", "/")).toBe(true);
    expect(isNavLinkActive("/dashboard", "/")).toBe(false);
  });
});
