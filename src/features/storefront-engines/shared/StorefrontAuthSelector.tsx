import React from "react";
import { useTenant } from "../../../Context/TenantContext";
import { IndustryType } from "../../../Types/Interface/ITenant";

// FreshMart Auth
import FreshMartSignIn from "../freshmart/auth/FreshMartSignIn";
import FreshMartSignUp from "../freshmart/auth/FreshMartSignUp";

// FASHOR Auth
import FashorSignIn from "../fashor/auth/FashorSignIn";
import FashorSignUp from "../fashor/auth/FashorSignUp";

// FOODLY Auth
import FoodlySignIn from "../foodly/auth/FoodlySignIn";
import FoodlySignUp from "../foodly/auth/FoodlySignUp";

interface StorefrontAuthSelectorProps {
  mode: "signin" | "signup";
}

export const StorefrontAuthSelector: React.FC<StorefrontAuthSelectorProps> = ({ mode }) => {
  const { tenant } = useTenant();
  const industry = tenant?.industryType;

  if (mode === "signup") {
    switch (industry) {
      case IndustryType.KiranaGrocery:
        return <FreshMartSignUp />;
      case IndustryType.FoodRestaurant:
        return <FoodlySignUp />;
      case IndustryType.ClothingFashion:
      default:
        return <FashorSignUp />;
    }
  }

  // mode === "signin"
  switch (industry) {
    case IndustryType.KiranaGrocery:
      return <FreshMartSignIn />;
    case IndustryType.FoodRestaurant:
      return <FoodlySignIn />;
    case IndustryType.ClothingFashion:
    default:
      return <FashorSignIn />;
  }
};

export default StorefrontAuthSelector;
