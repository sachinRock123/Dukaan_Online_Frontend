import React from "react";
import { useTenant } from "../../../Context/TenantContext";
import { TenantStatus, IndustryType } from "../../../Types/Interface/ITenant";
import StorefrontHoldNotice from "./StorefrontHoldNotice";
import FreshMartProductDetail from "../freshmart/FreshMartProductDetail";
import FashorProductDetail from "../fashor/FashorProductDetail";
import FoodlyProductDetail from "../foodly/FoodlyProductDetail";

export const ProductDetailSelector: React.FC = () => {
  const { tenant } = useTenant();

  // 1. Maintenance / OnHold check
  const isOnHold =
    tenant &&
    (tenant.status === TenantStatus.OnHold ||
      (tenant as any).status === 4 ||
      (tenant as any).status === "OnHold");

  if (isOnHold) {
    return <StorefrontHoldNotice tenant={tenant} />;
  }

  // 2. Dynamic Industry Routing for Product Detail Page (PDP)
  const industry = tenant?.industryType;

  switch (industry) {
    case IndustryType.KiranaGrocery:
      return <FreshMartProductDetail />;

    case IndustryType.FoodRestaurant:
      return <FoodlyProductDetail />;

    case IndustryType.ClothingFashion:
    default:
      return <FashorProductDetail />;
  }
};

export default ProductDetailSelector;
