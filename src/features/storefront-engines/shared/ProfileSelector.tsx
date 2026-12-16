import React from "react";
import { useTenant } from "../../../Context/TenantContext";
import { IndustryType } from "../../../Types/Interface/ITenant";

import { FreshMartProfile } from "../freshmart/profile/FreshMartProfile";
import { FashorProfile } from "../fashor/profile/FashorProfile";
import { FoodlyProfile } from "../foodly/profile/FoodlyProfile";

export const ProfileSelector: React.FC = () => {
  const { tenant } = useTenant();
  const industry = tenant?.industryType;

  switch (industry) {
    case IndustryType.KiranaGrocery:
      return <FreshMartProfile />;
    case IndustryType.FoodRestaurant:
      return <FoodlyProfile />;
    case IndustryType.ClothingFashion:
    default:
      return <FashorProfile />;
  }
};

export default ProfileSelector;
