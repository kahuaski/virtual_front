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
  | "settings:read"
  | "checkout:write";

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
  roleId?: string;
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
  roleId?: string;
  tenantId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  email: string;
  password: string;
  tenantId: string;
  role: LocalRole;
  roleId?: string;
}

export interface ListUsersParams {
  page?: number;
  limit?: number;
}

export type RbacCatalogStatus = "ACTIVE" | "INACTIVE" | "DEPRECATED";
export type RbacRoleScope = "GLOBAL" | "TENANT";

export interface RbacAction {
  id: string;
  code: string;
  name: string;
  description: string | null;
  status: RbacCatalogStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ListRbacActionsParams {
  status?: RbacCatalogStatus;
}

export interface CreateRbacActionInput {
  code: string;
  name: string;
  description?: string | null;
}

export interface UpdateRbacActionInput {
  name?: string;
  description?: string | null;
  status?: RbacCatalogStatus;
}

export interface RbacPermission {
  id: string;
  key: string;
  resource: string;
  actionId: string;
  actionCode: string;
  actionName: string;
  name: string;
  description: string | null;
  status: RbacCatalogStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ListRbacPermissionsParams {
  resource?: string;
  actionId?: string;
  status?: RbacCatalogStatus;
}

export interface CreateRbacPermissionInput {
  resource: string;
  actionId: string;
  name: string;
  description?: string | null;
}

export interface UpdateRbacPermissionInput {
  name?: string;
  description?: string | null;
  status?: RbacCatalogStatus;
}

export interface RbacRole {
  id: string;
  key: string;
  code: string;
  name: string;
  description: string | null;
  scope: RbacRoleScope;
  tenantId: string | null;
  status: RbacCatalogStatus;
  isSystem: boolean;
  permissions: RbacPermission[];
  createdAt: string;
  updatedAt: string;
}

export interface ListRbacRolesParams {
  tenantId?: string;
  scope?: RbacRoleScope;
  status?: RbacCatalogStatus;
}

export interface CreateRbacRoleInput {
  tenantId?: string;
  code: string;
  name: string;
  description?: string | null;
  permissionIds?: string[];
}

export interface UpdateRbacRoleInput {
  tenantId?: string;
  name?: string;
  description?: string | null;
  status?: RbacCatalogStatus;
}

export interface ReplaceRolePermissionsInput {
  permissionIds: string[];
}

export interface AssignUserRoleInput {
  roleId: string;
}

export interface AssignUserRoleResponse {
  id: string;
  email: string;
  role: Role;
  roleId: string;
  tenantId: string | null;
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

export interface UpdateTenantInput {
  name?: string;
  slug?: string;
  whatsappNumber?: string;
  bankDetails?: Record<string, unknown>;
  isActive?: boolean;
}

export interface ListTenantsParams {
  page?: number;
  limit?: number;
  isActive?: boolean;
}

export type BankAccountType = "AHORROS" | "CORRIENTE" | "DEUNA_QR" | "OTRO";

export type EcuadorBankCode =
  | "PICHINCHA"
  | "PRODUBANCO"
  | "PACIFICO"
  | "AUSTRO"
  | "INTERNACIONAL"
  | "GUAYAQUIL"
  | "DEUNA"
  | "OTRO";

export interface EcuadorBankInfo {
  code: EcuadorBankCode;
  name: string;
  shortName: string;
  brandColor: string;
  accentColor: string;
  textColor: string;
  iconUrl: string;
}

export interface TenantBankAccount {
  id: string;
  bankCode?: EcuadorBankCode;
  bankName: string;
  bankIconUrl?: string;
  brandColor?: string;
  accountType: BankAccountType;
  accountNumber: string;
  accountHolder: string;
  taxId: string | null;
  email: string | null;
  qrImageUrl: string | null;
  instructions: string | null;
  isPrimary: boolean;
  isActive: boolean;
}

export interface TenantBankAccountInput {
  id?: string;
  bankCode?: EcuadorBankCode;
  bankName: string;
  accountType?: BankAccountType;
  accountNumber: string;
  accountHolder: string;
  taxId?: string | null;
  email?: string | null;
  qrImageUrl?: string | null;
  instructions?: string | null;
  isPrimary?: boolean;
  isActive?: boolean;
}

export interface TenantPaymentSettings {
  tenantId: string;
  whatsappNumber: string;
  instructions?: string | null;
  bankAccounts?: TenantBankAccount[];
  bankDetails: Record<string, unknown>;
}

export interface UpdateTenantPaymentSettingsInput {
  tenantId?: string;
  whatsappNumber?: string;
  instructions?: string | null;
  bankAccounts?: TenantBankAccountInput[];
  bankDetails?: Record<string, unknown>;
}

export interface TenantShippingAddress {
  id: string | null;
  tenantId: string;
  label: string | null;
  line1: string;
  line2: string | null;
  city: string;
  stateProvince: string | null;
  postalCode: string | null;
  countryCode: string;
  isDefaultFallback: boolean;
}

export interface UpdateTenantShippingAddressInput {
  tenantId?: string;
  label?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  stateProvince?: string | null;
  postalCode?: string | null;
  countryCode?: string;
}

export type ProductKind = "STOCK" | "UNIQUE";
export type ProductCatalogStatus = "ACTIVE" | "INACTIVE";
export type ProductStockStatus = "OUT_OF_STOCK" | "LOW" | "IN_STOCK";
export type ProductSalesStatus = "NONE" | "PENDING_SALE" | "SOLD";
export type ProductListSort =
  "newest" | "featured" | "best_selling" | "biggest_discount";
export type ProductUnitStatus =
  "AVAILABLE" | "RESERVED" | "SOLD" | "DAMAGED" | "RETURNED";
export type ManualProductUnitStatus = "AVAILABLE" | "DAMAGED" | "RETURNED";

export interface ProductUnit {
  id: string;
  tenantId: string;
  productId: string;
  code: string;
  status: ProductUnitStatus;
  unitPriceAmount: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductUnitInput {
  tenantId?: string;
  code: string;
  unitPriceAmount: string;
  currency: string;
}

export interface ListProductUnitsParams {
  tenantId?: string;
  status?: ProductUnitStatus;
  page?: number;
  limit?: number;
}

export interface TransitionProductUnitStatusInput {
  tenantId?: string;
  status: ProductUnitStatus;
}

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
  minStock?: number;
  maxStock?: number | null;
  unitPriceAmount: string;
  currency: string;
}

export interface ProductPricing {
  basePrice: string;
  discountAmount: string;
  finalPrice: string;
  currency: string;
  offerId: string;
  discountType?: OfferType;
  discountValue?: string;
  minQuantity?: number;
  maxUnits?: number | null;
  remainingOfferUnits?: number | null;
  badgeText?: string | null;
}

export interface ProductStatusSummary {
  catalogStatus: ProductCatalogStatus;
  stockStatus: ProductStockStatus;
  salesStatus: ProductSalesStatus;
}

export interface ProductAvailabilitySummary {
  physicalStock: number | null;
  pendingQuantity: number;
  availableToSell: number;
  minStock: number | null;
  maxStock: number | null;
  availableUnits: number | null;
  reservedUnits: number | null;
  soldUnits: number | null;
}

export type CategoryAttributeFieldType =
  "text" | "number" | "select" | "boolean" | "color";

export interface CategoryAttributeField {
  key: string;
  label: string;
  type: CategoryAttributeFieldType;
  unit?: string;
  required?: boolean;
  isVariantAxis?: boolean;
  options?: string[];
}

export interface CategoryAttributeSchema {
  fields: CategoryAttributeField[];
}

export interface Category {
  id: string;
  tenantId: string;
  name: string;
  slug: string;
  description: string | null;
  attributeSchema: CategoryAttributeSchema | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ListCategoriesParams {
  tenantId?: string;
  activeOnly?: boolean;
}

export interface CreateCategoryInput {
  tenantId?: string;
  name: string;
  slug?: string;
  description?: string | null;
  attributeSchema?: CategoryAttributeSchema | null;
  isActive?: boolean;
}

export interface UpdateCategoryInput {
  tenantId?: string;
  name?: string;
  slug?: string;
  description?: string | null;
  attributeSchema?: CategoryAttributeSchema | null;
  isActive?: boolean;
}

export type ProductSpecificationValue = string | number | boolean | null;
export type ProductSpecifications = Record<string, ProductSpecificationValue>;

export type ProductVariantOptionType = "text" | "color" | "size" | "weight";

export interface ProductVariantOptionValue {
  label: string;
  value?: string;
}

export interface ProductVariantOptionDefinition {
  name: string;
  type: ProductVariantOptionType;
  values: ProductVariantOptionValue[];
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  title: string;
  options: Record<string, string>;
  unitPriceAmount: string;
  currency: string;
  stock: number;
  minStock: number;
  weightGrams: number | null;
  imageId: string | null;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductVariantItemInput {
  sku: string;
  title?: string;
  options: Record<string, string>;
  unitPriceAmount: string;
  currency: string;
  stock?: number;
  minStock?: number;
  weightGrams?: number | null;
  imageId?: string | null;
  isActive?: boolean;
}

export interface CreateProductVariantInput extends CreateProductVariantItemInput {
  tenantId?: string;
}

export interface BulkCreateProductVariantsInput {
  tenantId?: string;
  items: CreateProductVariantItemInput[];
}

export interface UpdateProductVariantInput {
  tenantId?: string;
  sku?: string;
  title?: string;
  options?: Record<string, string>;
  unitPriceAmount?: string;
  currency?: string;
  stock?: number;
  minStock?: number;
  weightGrams?: number | null;
  imageId?: string | null;
  isActive?: boolean;
}

export interface Product {
  id: string;
  tenantId: string;
  categoryId?: string | null;
  externalSource?: string | null;
  externalId?: string | null;
  name: string;
  slug: string;
  description: string;
  kind: ProductKind;
  weightGrams?: number | null;
  specifications?: ProductSpecifications | null;
  variantOptions?: ProductVariantOptionDefinition[] | null;
  images: ProductImage[];
  inventory: ProductInventorySummary | null;
  variants?: ProductVariant[];
  pricing: ProductPricing | null;
  status?: ProductStatusSummary;
  availability?: ProductAvailabilitySummary;
  isActive: boolean;
  isFeatured?: boolean;
  featuredPosition?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ListProductsParams {
  page?: number;
  limit?: number;
  tenantId?: string;
  featured?: boolean;
  onSale?: boolean;
  sort?: ProductListSort;
}

export interface CreateProductInventoryInput {
  unitPriceAmount: string;
  currency: string;
  stock?: number;
  minStock?: number;
  maxStock?: number | null;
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
  categoryId?: string | null;
  kind?: ProductKind;
  weightGrams?: number | null;
  specifications?: ProductSpecifications | null;
  variantOptions?: ProductVariantOptionDefinition[] | null;
  isActive?: boolean;
  isFeatured?: boolean;
  featuredPosition?: number;
  inventory?: CreateProductInventoryInput | null;
  images?: CreateProductImageInput[];
}

export interface UpdateProductInput {
  tenantId?: string;
  categoryId?: string | null;
  name?: string;
  description?: string;
  kind?: ProductKind;
  weightGrams?: number | null;
  specifications?: ProductSpecifications | null;
  variantOptions?: ProductVariantOptionDefinition[] | null;
  isActive?: boolean;
  isFeatured?: boolean;
  featuredPosition?: number;
}

export interface InventoryItem {
  id: string;
  tenantId: string;
  productId: string;
  stock: number;
  minStock?: number;
  maxStock?: number | null;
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
  minStock?: number;
  maxStock?: number | null;
}

export interface UpdateInventoryInput {
  tenantId?: string;
  unitPriceAmount?: string;
  currency?: string;
  stock?: number;
  minStock?: number;
  maxStock?: number | null;
}

export type InventoryMovementReason =
  | "INITIAL"
  | "RESTOCK"
  | "ADJUSTMENT_IN"
  | "ADJUSTMENT_OUT"
  | "SALE"
  | "SALE_CANCELLATION"
  | "DAMAGE"
  | "RETURN";

export type ManualInventoryMovementReason =
  "RESTOCK" | "ADJUSTMENT_IN" | "ADJUSTMENT_OUT" | "DAMAGE" | "RETURN";

export interface InventoryMovement {
  id: string;
  tenantId: string;
  productId: string;
  quantity: number;
  reason: InventoryMovementReason;
  createdAt: string;
}

export interface CreateInventoryMovementInput {
  tenantId?: string;
  quantity: number;
  reason: ManualInventoryMovementReason;
}

export interface RecordInventoryMovementResponse {
  inventory: InventoryItem;
  movement: InventoryMovement;
}

export interface ListInventoryMovementsParams {
  tenantId?: string;
  page?: number;
  limit?: number;
  reason?: InventoryMovementReason;
  from?: string;
  to?: string;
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
  maxUnits?: number | null;
  soldUnits?: number;
  remainingUnits?: number | null;
  minQuantity?: number;
  badgeText?: string | null;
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
  maxUnits?: number | null;
  minQuantity?: number;
  badgeText?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
}

export interface UpdateOfferInput {
  tenantId?: string;
  name?: string;
  type?: OfferType;
  value?: string;
  currency?: string | null;
  maxUnits?: number | null;
  minQuantity?: number;
  badgeText?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
}

export type OrderStatus = "PENDING" | "PAID" | "CANCELLED" | "COMPLETED";

export type OrderItemDiscountType = "NONE" | "PERCENTAGE" | "FIXED_AMOUNT";

export interface OrderCustomer {
  name: string | null;
  taxId: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city?: string | null;
  cityGeoId?: number | null;
  reference?: string | null;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName?: string | null;
  productUnitId: string | null;
  unitCode?: string | null;
  productVariantId?: string | null;
  variantTitle?: string | null;
  quantity: number;
  unitPrice: string;
  offerId: string | null;
  discountType: OrderItemDiscountType;
  discountValue: string | null;
  discountAmount: string;
  createdAt: string;
}

export interface Order {
  id: string;
  number: string;
  status: OrderStatus;
  currency: string;
  subtotal: string;
  discountAmount: string;
  shippingAmount?: string;
  shippingCarrierCode?: string | null;
  shippingCarrierName?: string | null;
  shippingInsured?: boolean;
  shippingIsCod?: boolean;
  total: string;
  customerId: string | null;
  customer: OrderCustomer;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

export interface CreateOrderItemInput {
  productId?: string;
  productUnitId?: string;
  productVariantId?: string;
  quantity?: number;
}

export interface OrderAttributionInput {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
}

export interface OrderShippingInput {
  amount: string;
  carrierCode?: string;
  carrierName?: string;
  insured?: boolean;
  isCod?: boolean;
}

export interface OrderCustomerInput {
  name?: string;
  taxId?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  cityGeoId?: number;
  reference?: string;
}

export interface CreateOrderInput {
  tenantId?: string;
  customerId?: string;
  customer?: OrderCustomerInput;
  shipping?: OrderShippingInput;
  attribution?: OrderAttributionInput;
  items: CreateOrderItemInput[];
}

export interface JetbyConfig {
  configured: boolean;
  tenantId: string;
  hasApiKey: boolean;
  hasWebhookSecret: boolean;
  warehouseId: number | null;
  originGeoId: number | null;
  originName: string | null;
  defaultCarriers: string[];
  enableCod: boolean;
  defaultWeightGrams: number;
  isActive: boolean;
  lastPingAt: string | null;
  updatedAt: string | null;
}

export interface UpsertJetbyConfigInput {
  tenantId?: string;
  apiKey?: string;
  warehouseId?: number | null;
  originGeoId?: number | null;
  originName?: string | null;
  webhookSecret?: string | null;
  defaultCarriers?: string[];
  enableCod?: boolean;
  defaultWeightGrams?: number;
  isActive?: boolean;
}

export interface JetbyWarehouse {
  id: number;
  nombre: string;
  direccion: string | null;
  geoId: number | null;
  contactoTelefono: string | null;
  estado: number | null;
}

export interface JetbyTestResponse {
  ping: {
    ok: boolean;
    cliente: string | null;
    scopes: string[];
    requestsHoy: number | null;
    limiteDia: number | null;
    limiteMinuto: number | null;
  };
  warehouses: JetbyWarehouse[];
}

export type OrderShipmentDeliveryType = "domicilio" | "agencia";

export interface CreateOrderShipmentInput {
  tenantId?: string;
  destinoGeoId?: number;
  destinoNombre?: string;
  destinoDireccion?: string;
  destinoTelefono?: string;
  destinoIdentificacion?: string;
  carrierId?: string;
  pesoKg?: number;
  valorDeclarado?: number;
  conRecaudo?: boolean;
  valorCobrar?: number;
  contenido?: string;
  tipoEntrega?: OrderShipmentDeliveryType;
  laarAgenciaId?: number;
  servientregaOficinaId?: number;
  permitirApertura?: boolean;
}

export interface OrderShipment {
  id: string;
  tenantId: string;
  orderId: string;
  provider: string;
  jetbyPedidoId: number | null;
  jetbyGuiaId: number | null;
  guiaNumero: string | null;
  codigoInterno: string | null;
  carrierCode: string | null;
  carrierName: string | null;
  destinoGeoId: number;
  destinoNombre: string;
  destinoDireccion: string;
  destinoTelefono: string;
  destinoIdentificacion: string | null;
  pesoKg: string;
  valorDeclarado: string;
  conRecaudo: boolean;
  valorCobrar: string;
  valorFlete: string | null;
  tipoEntrega: string;
  status: string;
  trackingUrl: string | null;
  avisos: string[];
  lastEventDescription: string | null;
  lastEventAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JetbyTrackingEvent {
  estado: string | null;
  descripcion: string | null;
  ubicacion: string | null;
  fecha: string | null;
}

export interface JetbyTrackingResponse {
  guia: string;
  transportadora: string | null;
  estadoExterno: string | null;
  fechaActualizacion: string | null;
  timeline: JetbyTrackingEvent[];
}

export interface ListOrdersParams {
  page?: number;
  limit?: number;
  tenantId?: string;
  status?: OrderStatus;
  customerId?: string;
  from?: string;
  to?: string;
}

export interface TransitionOrderStatusInput {
  status: OrderStatus;
  tenantId?: string;
}

export interface SaleNote {
  id: string;
  tenantId: string;
  number: string;
  orderId: string;
  customer: OrderCustomer;
  pdfKey: string;
  pdfUrl: string;
  issuedAt: string;
  createdAt: string;
}

export interface ListSaleNotesParams {
  page?: number;
  limit?: number;
  tenantId?: string;
  orderId?: string;
  from?: string;
  to?: string;
}

export interface AuditSummaryParams {
  tenantId?: string;
  days?: number;
}

export type AuditChannel =
  | "ADMIN_WEB"
  | "STOREFRONT_WEB"
  | "MOBILE_APP"
  | "API_CLIENT"
  | "UNKNOWN";

export type AuditAction =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "LOGOUT"
  | "TOKEN_REFRESH"
  | "RESOURCE_CREATED"
  | "RESOURCE_UPDATED"
  | "RESOURCE_DELETED"
  | "PAYMENT_ACTION"
  | "SHIPPING_ACTION"
  | "OTHER";

export interface AuditLog {
  id: string;
  tenantId: string | null;
  userId: string | null;
  email: string | null;
  userRole: string | null;
  action: AuditAction;
  channel: AuditChannel;
  success: boolean;
  failureReason: string | null;
  httpMethod: string | null;
  path: string | null;
  statusCode: number | null;
  resource: string | null;
  resourceId: string | null;
  ipAddress: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  locationSource: string | null;
  userAgent: string | null;
  deviceType: string | null;
  browser: string | null;
  os: string | null;
  origin: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface ListAuditLogsParams {
  tenantId?: string;
  userId?: string;
  action?: AuditAction;
  channel?: AuditChannel;
  success?: boolean;
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface AuditSummary {
  days: number;
  totalEvents: number;
  loginSuccessCount: number;
  loginFailedCount: number;
  byChannel: Array<{ channel: string; count: number }>;
  byAction: Array<{ action: string; count: number }>;
  topLocations: Array<{
    country: string | null;
    city: string | null;
    count: number;
  }>;
}

export interface ResendSaleNoteEmailInput {
  tenantId?: string;
  email?: string;
}

export interface ResendSaleNoteEmailResponse {
  sent: true;
  to: string;
  saleNoteNumber: string;
}

export type PaymentProvider = "PAYPHONE" | "TRANSFER";
export type PaymentIntentStatus =
  "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED" | "REFUNDED";
export type PaymentEvidenceStatus =
  "UNMATCHED" | "MATCHED" | "APPROVED" | "REJECTED";

export interface PaymentIntent {
  id: string;
  tenantId: string;
  orderId: string;
  provider: PaymentProvider;
  clientTransactionId: string;
  providerTransactionId: string | null;
  amountCents: number;
  amount: string;
  currency: string;
  status: PaymentIntentStatus;
  responseUrl: string | null;
  whatsappLink: string | null;
  confirmedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentEvidence {
  id: string;
  tenantId: string;
  paymentIntentId: string | null;
  provider: string;
  providerMessageId: string;
  from: string;
  subject: string;
  receiptUrl?: string | null;
  receivedAt: string;
  amountCents: number;
  amount?: string;
  currency: string;
  reference: string;
  status: PaymentEvidenceStatus;
  approvedByUserId: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListTransferEvidencesParams {
  tenantId?: string;
  status?: PaymentEvidenceStatus;
  paymentIntentId?: string;
  page?: number;
  limit?: number;
}

export interface RecordTransferEvidenceInput {
  tenantId?: string;
  provider?: string;
  providerMessageId: string;
  from: string;
  subject: string;
  receivedAt: string;
  amount: string;
  currency: string;
  reference: string;
  paymentIntentId?: string;
}

export interface RecordTransferEvidenceResponse {
  evidence: PaymentEvidence;
  duplicate: boolean;
}

export interface ApproveTransferEvidenceInput {
  tenantId?: string;
  paymentIntentId: string;
  amount: string;
  reference: string;
}

export interface ApproveTransferEvidenceResponse {
  evidence: PaymentEvidence;
  intent: PaymentIntent;
}

export interface RejectTransferEvidenceInput {
  tenantId?: string;
  reason?: string;
}

export interface RejectTransferEvidenceResponse {
  evidence: PaymentEvidence;
}

export interface Banner {
  id: string;
  tenantId: string;
  title: string;
  imageUrl: string;
  linkUrl: string | null;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
  currentlyActive: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface ListBannersParams {
  page?: number;
  limit?: number;
  activeOnly?: boolean;
  tenantId?: string;
}

export interface CreateBannerInput {
  tenantId?: string;
  title: string;
  imageUrl: string;
  linkUrl?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  isActive?: boolean;
  position?: number;
}

export interface UpdateBannerInput {
  tenantId?: string;
  title?: string;
  imageUrl?: string;
  linkUrl?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  isActive?: boolean;
  position?: number;
}

export type NotificationType =
  | "ORDER_CREATED"
  | "ORDER_STATUS_CHANGED"
  | "PAYMENT_APPROVED"
  | "TRANSFER_EVIDENCE_RECEIVED"
  | "SALE_NOTE_ISSUED"
  | "INVENTORY_LOW_STOCK"
  | "OFFER_QUOTA_LOW"
  | "OFFER_ENDED"
  | "PROMOTION_SUGGESTION";

export interface NotificationItem {
  id: string;
  tenantId: string;
  userId: string | null;
  type: NotificationType;
  title: string;
  body: string;
  metadata: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
}

export interface ListNotificationsParams {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
  tenantId?: string;
}

export interface PaginatedNotifications extends Paginated<NotificationItem> {
  unreadCount: number;
}

export interface MarkAllNotificationsReadResponse {
  updated: number;
}

export type RealtimeSyncResource =
  "orders" | "products" | "payments" | "reports";

export interface RealtimeSyncEvent {
  tenantId: string;
  resources: RealtimeSyncResource[];
  reason: string;
  orderId?: string;
  productIds?: string[];
  ts: string;
}

export type SalesReportGroupBy = "day" | "product";

export interface SalesReportParams {
  page?: number;
  limit?: number;
  tenantId?: string;
  from?: string;
  to?: string;
  currency?: string;
  status?: OrderStatus;
  productId?: string;
  groupBy?: SalesReportGroupBy;
}

export interface SalesReportItem {
  bucket: string;
  productId: string | null;
  productName: string | null;
  unitsSold: number;
  grossRevenue: string;
  discounts: string;
  netRevenue: string;
  ordersCount: number;
  returnedUnits: number;
  returnedAmount: string;
}

export interface SalesReportResponse {
  summary: {
    currency: string | null;
    grossRevenue: string;
    discounts: string;
    netRevenue: string;
    unitsSold: number;
    ordersCount: number;
    pendingOrdersCount: number;
    pendingAmount: string;
    cancelledOrdersCount: number;
    returnedUnits: number;
    returnedAmount: string;
    creditNotesCount: number;
    averageTicket: string;
  };
  items: SalesReportItem[];
  page: number;
  limit: number;
  total: number;
}

export interface InventoryReportParams {
  page?: number;
  limit?: number;
  tenantId?: string;
  currency?: string;
}

export interface InventoryReportStockItem {
  productId: string;
  name: string;
  slug: string;
  kind: ProductKind;
  isActive: boolean;
  stockStatus: ProductStockStatus;
  physicalStock: number | null;
  pendingQuantity: number;
  availableToSell: number;
  minStock: number | null;
  maxStock: number | null;
  unitPriceAmount: string | null;
  currency: string | null;
  valueAtPrice: string;
}

export interface InventoryReportResponse {
  currency: string | null;
  inventoryValueAtPrice: string;
  totalPhysicalStock: number;
  totalPendingQuantity: number;
  totalAvailableToSell: number;
  outOfStockCount: number;
  unitsByStatus: {
    AVAILABLE: number;
    RESERVED: number;
    SOLD: number;
    DAMAGED: number;
    RETURNED: number;
  };
  stockItems: Paginated<InventoryReportStockItem>;
  lowStockItems: InventoryReportStockItem[];
}

export interface InventoryMovementsReportParams {
  page?: number;
  limit?: number;
  tenantId?: string;
  productId?: string;
  reason?: InventoryMovementReason;
  from?: string;
  to?: string;
}

export interface InventoryMovementReportItem {
  id: string;
  tenantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  quantity: number;
  reason: InventoryMovementReason;
  createdAt: string;
}

export type InventoryMovementsReportResponse =
  Paginated<InventoryMovementReportItem>;

export interface PromotionsInsightsParams {
  tenantId?: string;
  days?: number;
  stagnantMaxSales?: number;
  minStock?: number;
  limit?: number;
}

export interface StagnantProductInsight {
  productId: string;
  name: string;
  slug: string;
  kind: ProductKind;
  stock: number;
  unitsSold: number;
  hasActiveOffer: boolean;
  suggestedAction: "CREATE_OFFER" | "MONITOR_OFFER";
}

export interface BestSellerInsight {
  productId: string;
  name: string;
  slug: string;
  kind: ProductKind;
  unitsSold: number;
  revenue: string;
  isFeatured: boolean;
  hasActiveOffer: boolean;
  suggestedAction: "FEATURE_WITHOUT_DISCOUNT" | "ALREADY_FEATURED";
}

export interface OfferPerformanceInsight {
  offerId: string;
  productId: string;
  productName: string;
  name: string;
  status: string;
  unitsSoldInPeriod: number;
  totalSoldUnits: number;
  maxUnits: number | null;
  remainingUnits: number | null;
  grossRevenue: string;
  totalDiscount: string;
  netRevenue: string;
}

export interface PromotionsInsightsResponse {
  periodDays: number;
  stagnantProducts: StagnantProductInsight[];
  bestSellers: BestSellerInsight[];
  offerPerformance: OfferPerformanceInsight[];
}

export interface NotifyPromotionsInsightsResponse {
  notified: boolean;
  stagnantWithoutOfferCount: number;
  bestSellersNotFeaturedCount: number;
}

export interface AnalyticsRangeParams {
  tenantId?: string;
  from?: string;
  to?: string;
}

export interface AnalyticsProductRotationParams extends AnalyticsRangeParams {
  limit?: number;
}

export interface AnalyticsHeatmapParams extends AnalyticsRangeParams {
  timezoneOffsetMinutes?: number;
}

export type AnalyticsFunnelStepKey =
  | "PAGE_VIEW"
  | "PRODUCT_VIEW"
  | "ADD_TO_CART"
  | "CHECKOUT_STARTED"
  | "ORDER_CREATED"
  | "ORDER_PAID";

export interface AnalyticsFunnelStep {
  step: AnalyticsFunnelStepKey;
  label: string;
  eventsCount: number;
  uniqueSessions: number;
  conversionFromPreviousPercent: number;
  conversionFromStartPercent: number;
}

export interface AnalyticsFunnelResponse {
  from: string;
  to: string;
  steps: AnalyticsFunnelStep[];
  overallConversionPercent: number;
}

export interface AnalyticsAcquisitionChannel {
  source: string;
  uniqueSessions: number;
  pageViews: number;
  productClicks: number;
  addToCarts: number;
  ordersCount: number;
  paidOrdersCount: number;
  revenue: string;
  conversionRatePercent: number;
}

export interface AnalyticsAcquisitionResponse {
  from: string;
  to: string;
  currency: string | null;
  totalSessions: number;
  totalOrders: number;
  totalRevenue: string;
  channels: AnalyticsAcquisitionChannel[];
}

export interface AnalyticsProductRotationItem {
  productId: string;
  name: string;
  slug: string;
  kind: ProductKind;
  views: number;
  clicks: number;
  ctrPercent: number;
  addToCarts: number;
  unitsSold: number;
  revenue: string;
  currentStock: number;
  rotationIndex: number;
  estimatedDaysOfStock: number | null;
  viewToPurchaseRatePercent: number;
}

export interface AnalyticsProductRotationResponse {
  from: string;
  to: string;
  periodDays: number;
  items: AnalyticsProductRotationItem[];
}

export interface AnalyticsHeatmapCell {
  dayOfWeek: number;
  hour: number;
  visits: number;
  productViews: number;
  ordersCount: number;
  intensity: number;
}

export interface AnalyticsHeatmapResponse {
  from: string;
  to: string;
  timezoneOffsetMinutes: number;
  totalVisits: number;
  totalProductViews: number;
  totalOrders: number;
  peakDayOfWeek: number | null;
  peakHour: number | null;
  cells: AnalyticsHeatmapCell[];
}

export type BulkProductRowAction =
  "CREATED" | "UPDATED" | "WOULD_CREATE" | "WOULD_UPDATE" | "FAILED";

export interface BulkProductItemInput {
  externalId?: string;
  name: string;
  description: string;
  kind?: ProductKind;
  categoryId?: string | null;
  categorySlug?: string | null;
  categoryName?: string | null;
  weightGrams?: number | null;
  specifications?: ProductSpecifications | null;
  variantOptions?: ProductVariantOptionDefinition[] | null;
  isActive?: boolean;
  isFeatured?: boolean;
  featuredPosition?: number;
  inventory?: CreateProductInventoryInput | null;
  images?: CreateProductImageInput[];
  variants?: CreateProductVariantItemInput[];
}

export interface BulkUpsertProductsInput {
  tenantId?: string;
  externalSource?: string;
  autoCreateCategories?: boolean;
  dryRun?: boolean;
  items: BulkProductItemInput[];
}

export interface BulkUpsertRowReport {
  index: number;
  identifier: string;
  action: BulkProductRowAction;
  productId?: string;
  slug?: string;
  error?: string;
}

export interface BulkUpsertProductsReport {
  dryRun: boolean;
  total: number;
  created: number;
  updated: number;
  failed: number;
  results: BulkUpsertRowReport[];
}

export type CatalogSyncAuthType = "NONE" | "BEARER" | "API_KEY_HEADER";

export interface CatalogFieldMapping {
  externalId?: string;
  name?: string;
  description?: string;
  price?: string;
  stock?: string;
  currency?: string;
  defaultCurrency?: string;
  defaultStock?: number;
  categoryName?: string;
  imageUrl?: string;
  weightGrams?: string;
}

export interface CatalogSyncSource {
  id: string;
  tenantId: string;
  name: string;
  sourceKey: string;
  endpointUrl: string;
  authType: CatalogSyncAuthType;
  authHeaderName: string | null;
  hasAuthSecret: boolean;
  itemsPath: string | null;
  fieldMapping: CatalogFieldMapping | null;
  autoCreateCategories: boolean;
  isActive: boolean;
  lastSyncedAt: string | null;
  lastSyncStatus: string | null;
  lastSyncSummary: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCatalogSyncSourceInput {
  tenantId?: string;
  name: string;
  sourceKey: string;
  endpointUrl: string;
  authType?: CatalogSyncAuthType;
  authHeaderName?: string | null;
  authSecret?: string | null;
  itemsPath?: string | null;
  fieldMapping?: CatalogFieldMapping | null;
  autoCreateCategories?: boolean;
  isActive?: boolean;
}

export interface UpdateCatalogSyncSourceInput {
  tenantId?: string;
  name?: string;
  endpointUrl?: string;
  authType?: CatalogSyncAuthType;
  authHeaderName?: string | null;
  authSecret?: string | null;
  itemsPath?: string | null;
  fieldMapping?: CatalogFieldMapping | null;
  autoCreateCategories?: boolean;
  isActive?: boolean;
}

export interface RunCatalogSyncInput {
  tenantId?: string;
  dryRun?: boolean;
}

export interface RunCatalogSyncResponse {
  sourceId: string;
  sourceKey: string;
  fetchedCount: number;
  report: BulkUpsertProductsReport;
}

export type TenantApiKeyScope = "catalog:read" | "catalog:write";

export interface TenantApiKey {
  id: string;
  tenantId: string;
  name: string;
  keyPrefix: string;
  scopes: TenantApiKeyScope[];
  isActive: boolean;
  lastUsedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface CreateTenantApiKeyInput {
  tenantId?: string;
  name: string;
  scopes?: TenantApiKeyScope[];
  expiresAt?: string | null;
}

export interface CreateTenantApiKeyResponse {
  apiKey: TenantApiKey;
  plainKey: string;
}
