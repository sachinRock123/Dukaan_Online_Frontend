import React from "react";
import { useTenant } from "../../../Context/TenantContext";
import { IndustryType } from "../../../Types/Interface/ITenant";

// FreshMart
import FreshMartForgotPassword from "../freshmart/auth/FreshMartForgotPassword";
import FreshMartResetPassword from "../freshmart/auth/FreshMartResetPassword";

// FASHOR
import FashorForgotPassword from "../fashor/auth/FashorForgotPassword";
import FashorResetPassword from "../fashor/auth/FashorResetPassword";

// FOODLY
import FoodlyForgotPassword from "../foodly/auth/FoodlyForgotPassword";
import FoodlyResetPassword from "../foodly/auth/FoodlyResetPassword";

interface StorefrontPasswordSelectorProps {
  mode: "forgot" | "reset";
}

export const StorefrontPasswordSelector: React.FC<StorefrontPasswordSelectorProps> = ({ mode }) => {
  const { tenant } = useTenant();
  const industry = tenant?.industryType;

  if (mode === "reset") {
    switch (industry) {
      case IndustryType.KiranaGrocery:
        return <FreshMartResetPassword />;
      case IndustryType.FoodRestaurant:
        return <FoodlyResetPassword />;
      case IndustryType.ClothingFashion:
      default:
        return <FashorResetPassword />;
    }
  }

  // mode === "forgot"
  switch (industry) {
    case IndustryType.KiranaGrocery:
      return <FreshMartForgotPassword />;
    case IndustryType.FoodRestaurant:
      return <FoodlyForgotPassword />;
    case IndustryType.ClothingFashion:
      default:
        return <FashorForgotPassword />;
  }
};

export default StorefrontPasswordSelector;
