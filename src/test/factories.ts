import { vi } from "vitest";
import type { AuthStatus } from "@/providers/auth-provider";
import type { AuthUser, Permission, Product, SignInInput } from "@/types/api";

export interface AuthValue {
  status: AuthStatus;
  user: AuthUser | null;
  permissions: Permission[];
  signIn: (input: SignInInput) => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  hasPermission: (permission: Permission) => boolean;
}

export function createUser(overrides: Partial<AuthUser> = {}): AuthUser {
  return {
    id: "user-1",
    email: "ana@example.com",
    role: "TENANT_ADMIN",
    tenantId: "tenant-1",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    permissions: ["catalog:read"],
    ...overrides,
  };
}

export function createAuthValue(overrides: Partial<AuthValue> = {}): AuthValue {
  const permissions = overrides.permissions ?? ["catalog:read"];

  return {
    status: "authenticated",
    user: createUser(),
    permissions,
    signIn: vi.fn().mockResolvedValue(undefined),
    signOut: vi.fn().mockResolvedValue(undefined),
    refreshSession: vi.fn().mockResolvedValue(undefined),
    hasPermission: (permission) => permissions.includes(permission),
    ...overrides,
  };
}

export function createProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "product-1",
    tenantId: "tenant-1",
    name: "Aceite de oliva",
    slug: "aceite-de-oliva",
    description: "Aceite virgen extra.",
    kind: "STOCK",
    images: [],
    inventory: null,
    pricing: null,
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}
