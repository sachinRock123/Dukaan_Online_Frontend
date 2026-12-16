import React from "react";
import { useTenant } from "../../../Context/TenantContext";
import { IndustryType } from "../../../Types/Interface/ITenant";

import FreshMartCart from "../freshmart/cart/FreshMartCart";
import FashorCart from "../fashor/cart/FashorCart";
import FoodlyCart from "../foodly/cart/FoodlyCart";

export const CartSelector: React.FC = () => {
  const { tenant } = useTenant();
  const industry = tenant?.industryType;

  switch (industry) {
    case IndustryType.KiranaGrocery:
      return <FreshMartCart />;
    case IndustryType.FoodRestaurant:
      return <FoodlyCart />;
    case IndustryType.ClothingFashion:
    default:
      return <FashorCart />;
  }
};

export default CartSelector;
