import { ROUTES } from "./routes";

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon?: string;
  badge?: string;
}

export const SUPER_ADMIN_NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", path: ROUTES.SUPER_ADMIN.DASHBOARD },
  { id: "applications", label: "Store Applications", path: ROUTES.SUPER_ADMIN.APPLICATIONS },
  { id: "stores", label: "Store Directory", path: ROUTES.SUPER_ADMIN.STORES },
  { id: "admins", label: "Platform Admins", path: ROUTES.SUPER_ADMIN.ADMINS },
  { id: "assignments", label: "Store Assignments", path: ROUTES.SUPER_ADMIN.ASSIGNMENTS },
  { id: "settings", label: "Platform Settings", path: ROUTES.SUPER_ADMIN.SETTINGS },
  { id: "audit-logs", label: "Audit Logs", path: ROUTES.SUPER_ADMIN.AUDIT_LOGS },
];

export const STORE_ADMIN_NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", path: ROUTES.STORE_ADMIN.DASHBOARD },
  { id: "products", label: "Products", path: ROUTES.STORE_ADMIN.PRODUCTS },
  { id: "categories", label: "Categories", path: ROUTES.STORE_ADMIN.CATEGORIES },
  { id: "inventory", label: "Inventory", path: ROUTES.STORE_ADMIN.INVENTORY },
  { id: "orders", label: "Orders", path: ROUTES.STORE_ADMIN.ORDERS },
  { id: "customers", label: "Customers", path: ROUTES.STORE_ADMIN.CUSTOMERS },
  { id: "analytics", label: "Analytics", path: ROUTES.STORE_ADMIN.ANALYTICS },
  { id: "store-settings", label: "Store Settings", path: ROUTES.STORE_ADMIN.SETTINGS },
];

export const getStorefrontNavItems = (slug: string = "style-thread"): NavItem[] => [
  { id: "home", label: "Home", path: ROUTES.STOREFRONT.ROOT(slug) },
  { id: "products", label: "Products", path: ROUTES.STOREFRONT.PRODUCTS(slug) },
  { id: "cart", label: "Cart", path: ROUTES.STOREFRONT.CART(slug) },
  { id: "wishlist", label: "Wishlist", path: ROUTES.STOREFRONT.WISHLIST(slug) },
  { id: "orders", label: "My Orders", path: ROUTES.STOREFRONT.ORDERS(slug) },
];
