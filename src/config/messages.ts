/**
 * DukaanOnline Standard Notification Messages & Error Text
 */

export const MESSAGES = {
  AUTH: {
    LOGIN_SUCCESS: "Welcome back!",
    LOGOUT_SUCCESS: "You have been signed out successfully.",
    SESSION_EXPIRED: "Your session has expired. Please sign in again.",
    UNAUTHORIZED: "Please sign in to access this area.",
    FORBIDDEN: "You do not have permission to view or manage this store.",
  },
  TENANT: {
    SLUG_AVAILABLE: "Slug is available for registration.",
    SLUG_TAKEN: "Store slug is already claimed by another active store.",
    APPLICATION_SUBMITTED: "Your store application has been submitted successfully!",
    SETTINGS_SAVED: "Store settings saved successfully.",
  },
  CART: {
    ITEM_ADDED: "Item added to cart.",
    ITEM_REMOVED: "Item removed from cart.",
    MAX_LIMIT_REACHED: "Maximum 5 items allowed per product variant.",
  },
  ORDER: {
    PLACED_SUCCESS: "Order placed successfully!",
    PAYMENT_FAILED: "Payment processing failed. Please try again.",
  },
  RETURNS: {
    REQUEST_SUBMITTED: "Return request submitted successfully.",
    WINDOW_EXPIRED: "The 15-day return window for this order has elapsed.",
  },
} as const;
