import { authService } from "./auth.service";
import { inventoryService } from "./inventory.service";
import { offersService } from "./offers.service";
import { productsService } from "./products.service";
import { tenantsService } from "./tenants.service";
import { usersService } from "./users.service";

export {
  authService,
  inventoryService,
  offersService,
  productsService,
  tenantsService,
  usersService,
};

export const services = {
  auth: authService,
  products: productsService,
  inventory: inventoryService,
  offers: offersService,
  users: usersService,
  tenants: tenantsService,
};
