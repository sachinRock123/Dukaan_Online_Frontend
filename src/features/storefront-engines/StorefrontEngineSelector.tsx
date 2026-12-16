import React from "react";
import { Tenant, TenantStatus, IndustryType } from "../../Types/Interface/ITenant";
import { StorefrontEngineProps } from "./shared/types";
import StorefrontHoldNotice from "./shared/StorefrontHoldNotice";
import FreshMartHome from "./freshmart/FreshMartHome";
import FashorHome from "./fashor/FashorHome";
import FoodlyHome from "./foodly/FoodlyHome";

interface StorefrontEngineSelectorProps extends StorefrontEngineProps {
  tenant: Tenant | null;
}

export const StorefrontEngineSelector: React.FC<StorefrontEngineSelectorProps> = (props) => {
  const { tenant } = props;

  // 1. Check if the website has been put on hold by Super Admin (HTTP 503 equivalent view)
  const isOnHold =
    tenant &&
    (tenant.status === TenantStatus.OnHold ||
      (tenant as any).status === 4 ||
      (tenant as any).status === "OnHold");

  if (isOnHold) {
    return <StorefrontHoldNotice tenant={tenant} />;
  }

  // 2. Multi-Industry Storefront Engine Routing
  const industry = tenant?.industryType;

  switch (industry) {
    case IndustryType.KiranaGrocery:
      return <FreshMartHome {...props} />;

    case IndustryType.FoodRestaurant:
      return <FoodlyHome {...props} />;

    case IndustryType.ClothingFashion:
    default:
      return <FashorHome {...props} />;
  }
};

export default StorefrontEngineSelector;
