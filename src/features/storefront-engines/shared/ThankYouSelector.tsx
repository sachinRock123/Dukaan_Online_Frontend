import React from "react";
import { useTenant } from "../../../Context/TenantContext";
import { IndustryType } from "../../../Types/Interface/ITenant";

import FreshMartThankYou from "../freshmart/cart/FreshMartThankYou";
import FashorThankYou from "../fashor/cart/FashorThankYou";
import FoodlyThankYou from "../foodly/cart/FoodlyThankYou";

export const ThankYouSelector: React.FC = () => {
  const { tenant } = useTenant();
  const industry = tenant?.industryType;

  switch (industry) {
    case IndustryType.KiranaGrocery:
      return <FreshMartThankYou />;
    case IndustryType.FoodRestaurant:
      return <FoodlyThankYou />;
    case IndustryType.ClothingFashion:
    default:
      return <FashorThankYou />;
  }
};

export default ThankYouSelector;
