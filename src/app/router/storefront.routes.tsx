import React from "react";
import { Route, Navigate, useParams } from "react-router-dom";
import ProtectedRoute from "../../ProtectedRoute";
import PublicRoute from "../../PublicRoute";
import StorefrontLayout from "../../layouts/StorefrontLayout/StorefrontLayout";
import Home from "../../Pages/Home/Home";
import About from "../../Pages/About/About";
import ProductDetailSelector from "../../features/storefront-engines/shared/ProductDetailSelector";
import StorefrontAuthSelector from "../../features/storefront-engines/shared/StorefrontAuthSelector";
import StorefrontPasswordSelector from "../../features/storefront-engines/shared/StorefrontPasswordSelector";
import ProfileSelector from "../../features/storefront-engines/shared/ProfileSelector";
import CartSelector from "../../features/storefront-engines/shared/CartSelector";
import ThankYouSelector from "../../features/storefront-engines/shared/ThankYouSelector";
import WishlistSelector from "../../features/storefront-engines/shared/WishlistSelector";
import OrderTrackingSelector from "../../features/storefront-engines/shared/OrderTrackingSelector";
import Confirm from "../../Pages/Login/Confirm";
import AddProduct from "../../Pages/AddProduct/AddProduct";
import SellerDashboard from "../../features/seller/pages/SellerDashboard";
import SellerProductsPage from "../../features/seller/pages/SellerProductsPage";
import SellerOrdersPage from "../../features/seller/pages/SellerOrdersPage";
import SellerInventoryPage from "../../features/seller/pages/SellerInventoryPage";
import SellerAnalyticsPage from "../../features/seller/pages/SellerAnalyticsPage";
import SellerBillingPage from "../../features/seller/pages/SellerBillingPage";
import { useTenant } from "../../Context/TenantContext";

const LegacyProductRedirect: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { activeSlug } = useTenant();
  return <Navigate to={`/store/${activeSlug || "style-thread"}/product/${id}`} replace />;
};

const LegacySellerAddProductRedirect: React.FC = () => {
  const { storeSlug } = useParams<{ storeSlug?: string }>();
  const { activeSlug } = useTenant();
  const slug = storeSlug || activeSlug || "style-thread";
  return <Navigate to={`/store/${slug}/seller/products/new`} replace />;
};

const LegacySellerEditProductRedirect: React.FC = () => {
  const { storeSlug, id } = useParams<{ storeSlug?: string; id?: string }>();
  const { activeSlug } = useTenant();
  const slug = storeSlug || activeSlug || "style-thread";
  return <Navigate to={`/store/${slug}/seller/products/edit/${id}`} replace />;
};

const LegacySellerOrdersRedirect: React.FC = () => {
  const { storeSlug } = useParams<{ storeSlug?: string }>();
  const { activeSlug } = useTenant();
  const slug = storeSlug || activeSlug || "style-thread";
  return <Navigate to={`/store/${slug}/seller/orders`} replace />;
};

const LegacySellerAnalyticsRedirect: React.FC = () => {
  const { storeSlug } = useParams<{ storeSlug?: string }>();
  const { activeSlug } = useTenant();
  const slug = storeSlug || activeSlug || "style-thread";
  return <Navigate to={`/store/${slug}/seller/analytics`} replace />;
};

const LegacySellerProductsRedirect: React.FC = () => {
  const { storeSlug } = useParams<{ storeSlug?: string }>();
  const { activeSlug } = useTenant();
  const slug = storeSlug || activeSlug || "style-thread";
  return <Navigate to={`/store/${slug}/seller/products`} replace />;
};

export const renderStorefrontRoutes = () => (
  <>
    {/* Client Storefronts wrapped in StorefrontLayout */}
    <Route element={<StorefrontLayout />}>
      <Route path="/store/:storeSlug" element={<Home />} />
      <Route
        path="/store/:storeSlug/signin"
        element={<PublicRoute element={<StorefrontAuthSelector mode="signin" />} />}
      />
      <Route
        path="/store/:storeSlug/signup"
        element={<PublicRoute element={<StorefrontAuthSelector mode="signup" />} />}
      />
      <Route
        path="/store/:storeSlug/forgot-password"
        element={<PublicRoute element={<StorefrontPasswordSelector mode="forgot" />} />}
      />
      <Route
        path="/store/:storeSlug/reset-password"
        element={<PublicRoute element={<StorefrontPasswordSelector mode="reset" />} />}
      />
      <Route path="/store/:storeSlug/about" element={<About />} />
      <Route path="/store/:storeSlug/thank-you" element={<ThankYouSelector />} />

      {/* Product views */}
      <Route path="/store/:storeSlug/product/:id" element={<ProductDetailSelector />} />
      <Route path="/store/:storeSlug/productDetail/:id" element={<ProductDetailSelector />} />

      {/* Customer Account & Cart */}
      <Route
        path="/store/:storeSlug/cart"
        element={<CartSelector />}
      />
      <Route
        path="/store/:storeSlug/profile"
        element={
          <ProtectedRoute
            element={ProfileSelector}
            allowedRoles={["SuperAdministrator", "Administrator", "Seller", "Visitor", "StoreAdmin", "StoreSeller", "StoreCustomer"]}
          />
        }
      />
      <Route
        path="/store/:storeSlug/wishlist"
        element={
          <ProtectedRoute
            element={WishlistSelector}
            allowedRoles={["SuperAdministrator", "Administrator", "Seller", "Visitor", "StoreAdmin", "StoreSeller", "StoreCustomer"]}
          />
        }
      />
      <Route
        path="/store/:storeSlug/orders/:id"
        element={
          <ProtectedRoute
            element={OrderTrackingSelector}
            allowedRoles={["SuperAdministrator", "Administrator", "Seller", "Visitor", "StoreAdmin", "StoreSeller", "StoreCustomer"]}
          />
        }
      />

      {/* Dedicated Seller Operations (inside customer storefront layout with seller navigation) */}
      <Route
        path="/store/:storeSlug/seller/dashboard"
        element={
          <ProtectedRoute
            element={SellerDashboard}
            allowedRoles={["Seller", "StoreSeller", "SuperAdministrator"]}
          />
        }
      />
      <Route
        path="/store/:storeSlug/seller/products"
        element={
          <ProtectedRoute
            element={SellerProductsPage}
            allowedRoles={["Seller", "StoreSeller", "SuperAdministrator"]}
          />
        }
      />
      <Route
        path="/store/:storeSlug/seller/products/new"
        element={
          <ProtectedRoute
            element={AddProduct}
            allowedRoles={["Seller", "StoreSeller", "SuperAdministrator"]}
          />
        }
      />
      <Route
        path="/store/:storeSlug/seller/products/edit/:id"
        element={
          <ProtectedRoute
            element={AddProduct}
            allowedRoles={["Seller", "StoreSeller", "SuperAdministrator"]}
          />
        }
      />
      <Route
        path="/store/:storeSlug/seller/orders"
        element={
          <ProtectedRoute
            element={SellerOrdersPage}
            allowedRoles={["Seller", "StoreSeller", "SuperAdministrator"]}
          />
        }
      />
      <Route
        path="/store/:storeSlug/seller/inventory"
        element={
          <ProtectedRoute
            element={SellerInventoryPage}
            allowedRoles={["Seller", "StoreSeller", "SuperAdministrator"]}
          />
        }
      />
      <Route
        path="/store/:storeSlug/seller/analytics"
        element={
          <ProtectedRoute
            element={SellerAnalyticsPage}
            allowedRoles={["Seller", "StoreSeller", "SuperAdministrator"]}
          />
        }
      />
      <Route
        path="/store/:storeSlug/seller/billing"
        element={
          <ProtectedRoute
            element={SellerBillingPage}
            allowedRoles={["Seller", "StoreSeller", "StoreAdmin", "Administrator", "SuperAdministrator"]}
          />
        }
      />

      {/* Legacy store operations redirected to dedicated Seller Storefront routes */}
      <Route path="/store/:storeSlug/addProduct" element={<LegacySellerAddProductRedirect />} />
      <Route path="/store/:storeSlug/editProduct/:id" element={<LegacySellerEditProductRedirect />} />
      <Route path="/store/:storeSlug/orders" element={<LegacySellerOrdersRedirect />} />
      <Route path="/store/:storeSlug/analytics" element={<LegacySellerAnalyticsRedirect />} />
      <Route path="/store/:storeSlug/productList" element={<LegacySellerProductsRedirect />} />
    </Route>

    {/* Registration confirmation */}
    <Route path="/confirm" element={<Confirm />} />

    {/* Legacy unscoped store shortcuts cleanly mapped to store-scoped routes */}
    <Route path="/signin" element={<Navigate to="/store/style-thread/signin" replace />} />
    <Route path="/signup" element={<Navigate to="/store/style-thread/signup" replace />} />
    <Route path="/forgot-password" element={<Navigate to="/store/style-thread/forgot-password" replace />} />
    <Route path="/reset-password" element={<Navigate to="/store/style-thread/reset-password" replace />} />
    <Route path="/thank-you" element={<Navigate to="/store/style-thread/thank-you" replace />} />
    <Route path="/seller/orders" element={<Navigate to="/store/style-thread/seller/orders" replace />} />
    <Route path="/seller/analytics" element={<Navigate to="/store/style-thread/seller/analytics" replace />} />
    <Route path="/productList" element={<Navigate to="/store/style-thread/seller/products" replace />} />
    <Route path="/addProduct" element={<Navigate to="/store/style-thread/seller/products/new" replace />} />
    <Route path="/editProduct/:id" element={<LegacySellerEditProductRedirect />} />
    <Route path="/profile" element={<Navigate to="/store/style-thread/profile" replace />} />
    <Route path="/wishlist" element={<Navigate to="/store/style-thread/wishlist" replace />} />
    <Route path="/product/:id" element={<LegacyProductRedirect />} />
    <Route path="/productDetail/:id" element={<LegacyProductRedirect />} />
    <Route path="/cart" element={<Navigate to="/store/style-thread/cart" replace />} />
  </>
);

export default renderStorefrontRoutes;
