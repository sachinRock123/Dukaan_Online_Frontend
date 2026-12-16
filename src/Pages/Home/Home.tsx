import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./Home.css";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchDropdowns, fetchProducts } from "../../Store/EntitySlices";
import { Product } from "../../Types/Interface/IProduct";
import { AppDispatch, RootState } from "../../Store/ConfigureStore";
import { DropdownOptions } from "../../Types/Interface/DropDown";
import { LoginModal } from "../../Components/LoginModal/LoginModal";
import { useAuth } from "../Login/useAuth";
import { useTenant } from "../../Context/TenantContext";
import { TenantStatus } from "../../Types/Interface/ITenant";
import { useToast } from "../../Utils/Helper/ToastNotifications";
import StorefrontEngineSelector from "../../features/storefront-engines/StorefrontEngineSelector";

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const productData = useSelector((state: RootState) => state?.products?.list) as Product[];
  const dropdownList = useSelector((state: RootState) => state.addProducts?.list);
  const dropdownOptions = (Array.isArray(dropdownList)
    ? dropdownList[0]
    : dropdownList) as DropdownOptions | undefined;
  const loading = useSelector((state: RootState) => state.products.loading);
  const { token, role, tenantRole } = useAuth();
  const { tenant, activeSlug } = useTenant();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  const searchTerm = useMemo(
    () => new URLSearchParams(location.search).get("search")?.trim() ?? "",
    [location.search],
  );

  // Show login popup when user is logged out and visiting home for the first time
  useEffect(() => {
    const hasSeenModal = sessionStorage.getItem("hasSeenLoginModal");
    if (!token && !hasSeenModal) {
      const timer = setTimeout(() => {
        setIsLoginModalOpen(true);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [token]);

  useEffect(() => {
    dispatch(fetchProducts(searchTerm ? { searchTerm } : undefined));
  }, [dispatch, searchTerm]);

  useEffect(() => {
    if (!dropdownOptions) {
      dispatch(fetchDropdowns(undefined));
    }
  }, [dispatch, dropdownOptions]);

  const handleCardClick = (product: Product) => {
    navigate(`/store/${activeSlug || "style-thread"}/product/${product.productId}`);
  };

  const { showToast } = useToast();

  const handleCloseLoginModal = () => {
    sessionStorage.setItem("hasSeenLoginModal", "true");
    setIsLoginModalOpen(false);
  };

  const handleLoginSuccess = () => {
    sessionStorage.setItem("hasSeenLoginModal", "true");
    setIsLoginModalOpen(false);
    showToast("success", "Welcome! You are now signed in.");
  };

  const isSuperAdmin = role === "SuperAdministrator";
  const isStoreAdmin = role === "StoreAdmin" || tenantRole === "StoreAdmin";
  const isAuthorizedAdmin = isSuperAdmin || isStoreAdmin;

  const isSetupPending =
    tenant &&
    (tenant.status === TenantStatus.SetupPending || (tenant as any).status === 3 || (tenant as any).status === "SetupPending");

  const isSuspended =
    tenant &&
    (tenant.status === TenantStatus.Suspended || (tenant as any).status === 2 || (tenant as any).status === "Suspended");

  if (isSuspended && !isSuperAdmin) {
    return (
      <div className="store-unavailable-container" style={{ padding: "6rem 1.5rem", textAlign: "center", maxWidth: "600px", margin: "0 auto" }}>
        <div style={{ fontSize: "3.5rem", color: "#ef4444", marginBottom: "1rem" }}>⚠️</div>
        <h2 style={{ fontSize: "1.85rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.5rem" }}>Store Temporarily Unavailable</h2>
        <p style={{ color: "#64748b", lineHeight: 1.6, marginBottom: "2rem" }}>
          {tenant?.suspensionReason || "This storefront has been suspended by platform administration. Please contact support."}
        </p>
        <button
          onClick={() => navigate("/")}
          style={{ padding: "0.75rem 1.5rem", borderRadius: "8px", background: "#0f172a", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
        >
          Return to Platform Home
        </button>
      </div>
    );
  }

  if (isSetupPending && !isAuthorizedAdmin) {
    return (
      <div className="store-unavailable-container" style={{ padding: "6rem 1.5rem", textAlign: "center", maxWidth: "620px", margin: "0 auto" }}>
        <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}>🚀</div>
        <h2 style={{ fontSize: "1.85rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.5rem" }}>Coming Soon: {tenant?.storeName}</h2>
        <p style={{ color: "#64748b", lineHeight: 1.6, marginBottom: "2rem" }}>
          This storefront has been approved and is currently undergoing initial catalog, branding, and shipping setup by its merchant team. Shoppers will be able to browse and purchase once the store is officially activated!
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <button
            onClick={() => navigate("/")}
            style={{ padding: "0.75rem 1.5rem", borderRadius: "8px", background: "#0f172a", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
          >
            Explore Platform
          </button>
          <button
            onClick={() => navigate("/admin/login")}
            style={{ padding: "0.75rem 1.5rem", borderRadius: "8px", background: "#f1f5f9", color: "#0f172a", border: "1px solid #cbd5e1", cursor: "pointer", fontWeight: 600 }}
          >
            Store Admin Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="home-page">
      {isSetupPending && isAuthorizedAdmin && (
        <div
          style={{
            background: "#fffbeb",
            borderBottom: "1px solid #fde68a",
            padding: "0.75rem 1.5rem",
            color: "#92400e",
            fontSize: "0.9rem",
            fontWeight: 600,
            textAlign: "center",
          }}
        >
          ⚙️ <strong>Administrator Preview:</strong> This store is currently in <code>SetupPending</code> state and hidden from public shoppers until an Admin is formally assigned or activated.
        </div>
      )}

      {/* Multi-Industry Storefront Engine (FreshMart Kirana, FASHOR Apparel, FOODLY Restaurant) */}
      <StorefrontEngineSelector
        tenant={tenant}
        products={productData}
        loading={loading}
        searchTerm={searchTerm}
        onCardClick={handleCardClick}
        onRequireLogin={() => setIsLoginModalOpen(true)}
        dropdownOptions={dropdownOptions}
      />

      {/* Login Popup for first-time / logged-out users */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={handleCloseLoginModal}
        onSuccess={handleLoginSuccess}
      />
    </main>
  );
};

export default Home;
