/**
 * DukaanOnline Form Validation Rules & Regular Expressions
 */

export const REGEX = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_INDIAN: /^[6-9]\d{9}$/,
  PINCODE_INDIAN: /^\d{6}$/,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  HEX_COLOR: /^#([0-9a-f]{3}|[0-9a-f]{6})$/i,
  PASSWORD_STRONG: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
} as const;

export const VALIDATION_RULES = {
  SLUG: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 50,
  },
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 100,
  },
  PASSWORD: {
    MIN_LENGTH: 8,
  },
  PRODUCT: {
    MIN_NAME_LENGTH: 3,
    MAX_NAME_LENGTH: 200,
    MAX_PRICE: 1000000,
  },
} as const;
