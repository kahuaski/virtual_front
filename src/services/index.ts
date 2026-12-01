import { authService } from "./auth.service";
import { inventoryService } from "./inventory.service";
import { offersService } from "./offers.service";
import { productImagesService } from "./product-images.service";
import { productsService } from "./products.service";
import { tenantsService } from "./tenants.service";
import { usersService } from "./users.service";

export {
  authService,
  inventoryService,
  offersService,
  productImagesService,
  productsService,
  tenantsService,
  usersService,
};

export const services = {
  auth: authService,
  products: productsService,
  productImages: productImagesService,
  inventory: inventoryService,
  offers: offersService,
  users: usersService,
  tenants: tenantsService,
};
