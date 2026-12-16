import React from "react";
import { useTenant } from "../../../Context/TenantContext";
import { IndustryType } from "../../../Types/Interface/ITenant";
import Wishlist from "../../../Pages/Wishlist/Wishlist";
import FashorWishlist from "../fashor/wishlist/FashorWishlist";

export const WishlistSelector: React.FC = () => {
  const { tenant, activeSlug } = useTenant();
  const industry = tenant?.industryType;
  const isFashor = activeSlug === "fashor-boutique" || activeSlug === "fashor" || industry === IndustryType.ClothingFashion;

  if (isFashor) {
    return <FashorWishlist />;
  }

  return <Wishlist />;
};

export default WishlistSelector;
