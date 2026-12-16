/**
 * DukaanOnline Role & Capability Matrix
 */

export const ROLES = {
  SUPER_ADMIN: "SuperAdministrator",
  ADMIN: "Administrator",
  STORE_ADMIN: "StoreAdmin",
  SELLER: "Seller",
  STORE_SELLER: "StoreSeller",
  VISITOR: "Visitor",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export interface CapabilityCheck {
  canManagePlatform: boolean;
  canApproveStoreRequests: boolean;
  canManageAssignedStore: boolean;
  canManageProducts: boolean;
  canManageOrders: boolean;
  canManageStoreSettings: boolean;
  canViewPlatformAnalytics: boolean;
  canViewStoreAnalytics: boolean;
  canPlaceOrders: boolean;
}

export function getUserCapabilities(role?: string | null, tenantRole?: string | null): CapabilityCheck {
  const isSuperAdmin = role === ROLES.SUPER_ADMIN;
  const isStoreAdmin = role === ROLES.ADMIN || role === ROLES.STORE_ADMIN || tenantRole === ROLES.STORE_ADMIN;
  const isSeller = role === ROLES.SELLER || role === ROLES.STORE_SELLER || tenantRole === ROLES.STORE_SELLER;

  return {
    canManagePlatform: isSuperAdmin,
    canApproveStoreRequests: isSuperAdmin,
    canManageAssignedStore: isSuperAdmin || isStoreAdmin,
    canManageProducts: isSuperAdmin || isStoreAdmin || isSeller,
    canManageOrders: isSuperAdmin || isStoreAdmin || isSeller,
    canManageStoreSettings: isSuperAdmin || isStoreAdmin,
    canViewPlatformAnalytics: isSuperAdmin,
    canViewStoreAnalytics: isSuperAdmin || isStoreAdmin || isSeller,
    canPlaceOrders: !isSuperAdmin,
  };
}
