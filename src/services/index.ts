import { authService } from "./auth.service";
import { inventoryService } from "./inventory.service";
import { offersService } from "./offers.service";
import { ordersService } from "./orders.service";
import { productImagesService } from "./product-images.service";
import { productsService } from "./products.service";
import { rbacService } from "./rbac.service";
import { reportsService } from "./reports.service";
import { saleNotesService } from "./sale-notes.service";
import { tenantsService } from "./tenants.service";
import { usersService } from "./users.service";

export {
  authService,
  inventoryService,
  offersService,
  ordersService,
  productImagesService,
  productsService,
  rbacService,
  reportsService,
  saleNotesService,
  tenantsService,
  usersService,
};

export const services = {
  auth: authService,
  products: productsService,
  rbac: rbacService,
  productImages: productImagesService,
  inventory: inventoryService,
  offers: offersService,
  orders: ordersService,
  reports: reportsService,
  saleNotes: saleNotesService,
  users: usersService,
  tenants: tenantsService,
};
