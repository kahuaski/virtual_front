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

export interface ListTenantsParams {
  page?: number;
  limit?: number;
  isActive?: boolean;
}

export interface TenantPaymentSettings {
  tenantId: string;
  whatsappNumber: string;
  bankDetails: Record<string, unknown>;
}

export interface UpdateTenantPaymentSettingsInput {
  tenantId?: string;
  whatsappNumber?: string;
  bankDetails?: Record<string, unknown>;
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
  kind?: ProductKind;
  isActive?: boolean;
  isFeatured?: boolean;
  featuredPosition?: number;
  inventory?: CreateProductInventoryInput | null;
  images?: CreateProductImageInput[];
}

export interface UpdateProductInput {
  tenantId?: string;
  name?: string;
  description?: string;
  kind?: ProductKind;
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
}

export interface OrderItem {
  id: string;
  productId: string;
  productUnitId: string | null;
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
  quantity?: number;
}

export interface OrderCustomerInput {
  name?: string;
  taxId?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface CreateOrderInput {
  tenantId?: string;
  customerId?: string;
  customer?: OrderCustomerInput;
  items: CreateOrderItemInput[];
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
