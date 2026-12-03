import { authService } from "./auth.service";
import { bannersService } from "./banners.service";
import { inventoryService } from "./inventory.service";
import { notificationsService } from "./notifications.service";
import { offersService } from "./offers.service";
import { ordersService } from "./orders.service";
import { paymentsService } from "./payments.service";
import { productImagesService } from "./product-images.service";
import { productUnitsService } from "./product-units.service";
import { productsService } from "./products.service";
import { rbacService } from "./rbac.service";
import { reportsService } from "./reports.service";
import { saleNotesService } from "./sale-notes.service";
import { tenantsService } from "./tenants.service";
import { usersService } from "./users.service";

export {
  authService,
  bannersService,
  inventoryService,
  notificationsService,
  offersService,
  ordersService,
  paymentsService,
  productImagesService,
  productUnitsService,
  productsService,
  rbacService,
  reportsService,
  saleNotesService,
  tenantsService,
  usersService,
};

export const services = {
  auth: authService,
  banners: bannersService,
  products: productsService,
  productUnits: productUnitsService,
  rbac: rbacService,
  productImages: productImagesService,
  inventory: inventoryService,
  notifications: notificationsService,
  offers: offersService,
  orders: ordersService,
  payments: paymentsService,
  reports: reportsService,
  saleNotes: saleNotesService,
  users: usersService,
  tenants: tenantsService,
};
