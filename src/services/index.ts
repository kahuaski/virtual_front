import { auditService } from "./audit.service";
import { authService } from "./auth.service";
import { bannersService } from "./banners.service";
import { categoriesService } from "./categories.service";
import { integrationsService } from "./integrations.service";
import { inventoryService } from "./inventory.service";
import { notificationsService } from "./notifications.service";
import { offersService } from "./offers.service";
import { ordersService } from "./orders.service";
import { paymentsService } from "./payments.service";
import { productImagesService } from "./product-images.service";
import { productUnitsService } from "./product-units.service";
import { productVariantsService } from "./product-variants.service";
import { productsService } from "./products.service";
import { rbacService } from "./rbac.service";
import { reportsService } from "./reports.service";
import { saleNotesService } from "./sale-notes.service";
import { shippingService } from "./shipping.service";
import { tenantsService } from "./tenants.service";
import { usersService } from "./users.service";

export {
  auditService,
  authService,
  bannersService,
  categoriesService,
  integrationsService,
  inventoryService,
  notificationsService,
  offersService,
  ordersService,
  paymentsService,
  productImagesService,
  productUnitsService,
  productVariantsService,
  productsService,
  rbacService,
  reportsService,
  saleNotesService,
  shippingService,
  tenantsService,
  usersService,
};

export const services = {
  audit: auditService,
  auth: authService,
  banners: bannersService,
  categories: categoriesService,
  integrations: integrationsService,
  products: productsService,
  productUnits: productUnitsService,
  productVariants: productVariantsService,
  rbac: rbacService,
  productImages: productImagesService,
  inventory: inventoryService,
  notifications: notificationsService,
  offers: offersService,
  orders: ordersService,
  payments: paymentsService,
  reports: reportsService,
  saleNotes: saleNotesService,
  shipping: shippingService,
  users: usersService,
  tenants: tenantsService,
};
