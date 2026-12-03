import { describe, expect, it } from "vitest";
import {
  dashboardNavItems,
  getAuthorizedNavItems,
  isNavLinkActive,
} from "@/lib/navigation/dashboard-navigation";

describe("dashboard-navigation", () => {
  it("filtra los enlaces según los permisos activos y rol", () => {
    const withoutPermissions = getAuthorizedNavItems(
      dashboardNavItems,
      () => false,
      "CUSTOMER",
    );
    const withCatalog = getAuthorizedNavItems(
      dashboardNavItems,
      (permission) => permission === "catalog:read",
      "TENANT_STAFF",
    );
    const withAllStaff = getAuthorizedNavItems(
      dashboardNavItems,
      () => true,
      "TENANT_STAFF",
    );
    const withAllAdmin = getAuthorizedNavItems(
      dashboardNavItems,
      () => true,
      "TENANT_ADMIN",
    );

    expect(withoutPermissions.map((item) => item.href)).toEqual(["/dashboard"]);
    expect(withCatalog.map((item) => item.href)).toEqual([
      "/dashboard",
      "/catalog",
      "/banners",
      "/inventory",
    ]);
    expect(withAllStaff.map((item) => item.href)).toEqual([
      "/dashboard",
      "/catalog",
      "/banners",
      "/inventory",
      "/orders",
      "/payments",
      "/reports",
      "/users",
    ]);
    expect(withAllAdmin.map((item) => item.href)).toEqual([
      "/dashboard",
      "/catalog",
      "/banners",
      "/inventory",
      "/orders",
      "/payments",
      "/reports",
      "/users",
      "/roles",
    ]);
  });

  it("detecta ruta activa exacta y en subrutas", () => {
    expect(isNavLinkActive("/catalog", "/catalog")).toBe(true);
    expect(isNavLinkActive("/catalog/123", "/catalog")).toBe(true);
    expect(isNavLinkActive("/catalog-extra", "/catalog")).toBe(false);
    expect(isNavLinkActive("/inventory", "/inventory")).toBe(true);
    expect(isNavLinkActive("/orders", "/orders")).toBe(true);
    expect(isNavLinkActive("/reports", "/reports")).toBe(true);
    expect(isNavLinkActive("/users", "/users")).toBe(true);
    expect(isNavLinkActive("/roles", "/roles")).toBe(true);
    expect(isNavLinkActive("/", "/")).toBe(true);
    expect(isNavLinkActive("/dashboard", "/")).toBe(false);
  });
});
