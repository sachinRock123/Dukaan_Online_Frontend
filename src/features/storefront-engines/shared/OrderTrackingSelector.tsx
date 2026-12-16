import React from "react";
import { useTenant } from "../../../Context/TenantContext";
import { IndustryType } from "../../../Types/Interface/ITenant";
import FashorOrderTracking from "../fashor/orders/FashorOrderTracking";

export const OrderTrackingSelector: React.FC = () => {
  const { tenant, activeSlug } = useTenant();
  const industry = tenant?.industryType;
  const isFashor = activeSlug === "fashor-boutique" || activeSlug === "fashor" || industry === IndustryType.ClothingFashion;

  if (isFashor) {
    return <FashorOrderTracking />;
  }

  // Fallback to Fashor order tracking as default multi-tenant milestone tracker
  return <FashorOrderTracking />;
};

export default OrderTrackingSelector;
