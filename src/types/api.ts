export type Role = "SUPER_ADMIN" | "TENANT_ADMIN" | "TENANT_STAFF" | "CUSTOMER";

export type LocalRole = Exclude<Role, "SUPER_ADMIN">;

export type Permission =
  | "catalog:read"
  | "catalog:write"
  | "sales:read"
  | "sales:write"
  | "users:read"
  | "users:create"
  | "billing:read"
  | "reports:read"
  | "settings:read";

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}

export interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  tenantId: string | null;
  createdAt: string;
  updatedAt: string;
  permissions: Permission[];
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  role: Role;
  tenantId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  email: string;
  password: string;
  tenantId: string;
  role: LocalRole;
}

export interface ListUsersParams {
  page?: number;
  limit?: number;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  whatsappNumber: string;
  bankDetails: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTenantInput {
  name: string;
  slug: string;
  whatsappNumber: string;
  bankDetails: Record<string, unknown>;
  isActive?: boolean;
}

export interface ListTenantsParams {
  page?: number;
  limit?: number;
  isActive?: boolean;
}

export type ProductKind = "STOCK" | "UNIQUE";

export interface ProductImage {
  id: string;
  url: string;
  altText: string | null;
  position: number;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInventorySummary {
  stock: number;
  unitPriceAmount: string;
  currency: string;
}

export interface ProductPricing {
  basePrice: string;
  discountAmount: string;
  finalPrice: string;
  currency: string;
  offerId: string;
}

export interface Product {
  id: string;
  tenantId: string;
  name: string;
  slug: string;
  description: string;
  kind: ProductKind;
  images: ProductImage[];
  inventory: ProductInventorySummary | null;
  pricing: ProductPricing | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ListProductsParams {
  page?: number;
  limit?: number;
  tenantId?: string;
}

export interface CreateProductInventoryInput {
  unitPriceAmount: string;
  currency: string;
  stock?: number;
}

export interface CreateProductImageInput {
  url: string;
  altText?: string | null;
}

export interface UploadedProductImage {
  url: string;
  key: string;
  contentType: "image/jpeg" | "image/png" | "image/webp";
  size: number;
}

export interface CreateProductInput {
  name: string;
  description: string;
  tenantId?: string;
  kind?: ProductKind;
  isActive?: boolean;
  inventory?: CreateProductInventoryInput | null;
  images?: CreateProductImageInput[];
}

export interface UpdateProductInput {
  tenantId?: string;
  name?: string;
  description?: string;
  kind?: ProductKind;
  isActive?: boolean;
}

export interface InventoryItem {
  id: string;
  tenantId: string;
  productId: string;
  stock: number;
  unitPriceAmount: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInventoryInput {
  tenantId?: string;
  unitPriceAmount: string;
  currency: string;
  stock?: number;
}

export interface UpdateInventoryInput {
  tenantId?: string;
  unitPriceAmount?: string;
  currency?: string;
  stock?: number;
}

export type OfferType = "PERCENTAGE" | "FIXED_AMOUNT";

export type OfferActivationMode = "DIRECT" | "SCHEDULED" | "MANUAL";

export type OfferStatus =
  "ACTIVE" | "SCHEDULED" | "PAUSED" | "ENDED" | "CANCELLED";

export interface ProductOffer {
  id: string;
  tenantId: string;
  productId: string;
  name: string;
  type: OfferType;
  value: string;
  currency: string | null;
  activationMode: OfferActivationMode;
  status: OfferStatus;
  effectiveStatus: OfferStatus;
  timezone: string;
  startsAt: string | null;
  endsAt: string | null;
  activatedAt: string | null;
  deactivatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListOffersParams {
  page?: number;
  limit?: number;
  status?: OfferStatus;
  activationMode?: OfferActivationMode;
  tenantId?: string;
}

export interface CreateOfferInput {
  name: string;
  type: OfferType;
  value: string;
  activationMode: OfferActivationMode;
  tenantId?: string;
  currency?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
}

export interface UpdateOfferInput {
  tenantId?: string;
  name?: string;
  type?: OfferType;
  value?: string;
  currency?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
}
