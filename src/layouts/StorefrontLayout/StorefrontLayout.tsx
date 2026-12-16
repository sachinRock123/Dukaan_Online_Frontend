import React from "react";
import { Outlet } from "react-router-dom";
import { useTenant } from "../../Context/TenantContext";
import { IndustryType } from "../../Types/Interface/ITenant";

// Category-Specific Dedicated Navbars & Footers
import FreshMartNavbar from "../../features/storefront-engines/freshmart/FreshMartNavbar";
import FreshMartFooter from "../../features/storefront-engines/freshmart/FreshMartFooter";
import FashorNavbar from "../../features/storefront-engines/fashor/FashorNavbar";
import FashorFooter from "../../features/storefront-engines/fashor/FashorFooter";
import "../../features/storefront-engines/fashor/FashorNavFooter.css";
import FoodlyNavbar from "../../features/storefront-engines/foodly/FoodlyNavbar";
import FoodlyFooter from "../../features/storefront-engines/foodly/FoodlyFooter";

export const StorefrontLayout: React.FC = () => {
  const { tenant } = useTenant();
  const industry = tenant?.industryType;

  // Dynamic Navbar resolution per industry
  const renderNavbar = () => {
    switch (industry) {
      case IndustryType.KiranaGrocery:
        return <FreshMartNavbar />;

      case IndustryType.FoodRestaurant:
        return <FoodlyNavbar />;

      case IndustryType.ClothingFashion:
      default:
        return <FashorNavbar />;
    }
  };

  // Dynamic Footer resolution per industry
  const renderFooter = () => {
    switch (industry) {
      case IndustryType.KiranaGrocery:
        return <FreshMartFooter />;

      case IndustryType.FoodRestaurant:
        return <FoodlyFooter />;

      case IndustryType.ClothingFashion:
      default:
        return <FashorFooter />;
    }
  };

  return (
    <div className={`storefront-layout industry-layout-${industry ?? "fashion"}`} style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {renderNavbar()}
      <main className="storefront-main" style={{ flex: 1 }}>
        <Outlet />
      </main>
      {renderFooter()}
    </div>
  );
};

export default StorefrontLayout;
