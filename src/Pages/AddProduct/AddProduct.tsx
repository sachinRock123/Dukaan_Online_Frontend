import React, { useEffect, useState, ChangeEvent, FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { fetchDropdowns, fetchProducts } from "../../Store/EntitySlices";
import { ProductVariantsList } from "../../Components/ProductVariantList/ProductVariantsList";
import "./AddProduct.css";
import { Input } from "../../Components/Atoms/Input";
import { FormGroup } from "../../Components/Atoms/FormGroup";
import "react-toastify/dist/ReactToastify.css";
import {
  Product,
  ProductVariant
} from "../../Types/Interface/IProduct";
import { AppDispatch, RootState } from "../../Store/ConfigureStore";
import { useToast } from "../../Utils/Helper/ToastNotifications";
import { getStoredToken } from "../../Utils/Helper/authHelpers";
import { resolveActiveTenantSlug } from "../../Utils/tenantHelper";
import { useTenant } from "../../Context/TenantContext";
import { IndustryType } from "../../Types/Interface/ITenant";
import fashionService, { FALLBACK_FASHION_CATEGORIES } from "../../Services/fashionService";
import { FashionCategory } from "../../Types/Interface/IFashionMarketplace";
import Loader from "../../Components/Loader/Loader";
import {
  FaArrowLeft,
  FaBox,
  FaTags,
  FaSlidersH,
  FaCheck,
  FaSpinner,
  FaUtensils,
  FaAppleAlt,
  FaTshirt,
  FaClock,
  FaLeaf,
} from "react-icons/fa";

interface KiranaAttributes {
  unitOfMeasure: string;
  packSize: string;
  shelfLife: string;
  organicCertified: boolean;
  fssaiNumber: string;
}

interface FoodAttributes {
  prepTimeMinutes: number;
  dietaryType: "Veg" | "Non-Veg" | "Vegan" | "Egg";
  spiceLevel: "Mild" | "Medium" | "Spicy" | "Extra Hot";
  servingSize: string;
  isCustomizable: boolean;
}

const AddProduct: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const navigate = useNavigate();
  const { id, storeSlug } = useParams<{ id?: string; storeSlug?: string }>();
  const { tenant } = useTenant();
  const { product: initialProduct } = location.state || {};
  const productsFromStore = useSelector((state: RootState) => state.products?.list as Product[]) || [];
  const { showToast } = useToast();
  const [loader, setLoading] = useState<boolean>(false);

  // Industry adaptation: detects from tenant or allows merchant override
  const initialIndustry: IndustryType =
    initialProduct?.industryType ||
    tenant?.industryType ||
    IndustryType.ClothingFashion;
  const [industry, setIndustry] = useState<IndustryType>(initialIndustry);

  // Kirana Grocery Adaptive State
  const [kiranaAttrs, setKiranaAttrs] = useState<KiranaAttributes>({
    unitOfMeasure: "kg",
    packSize: "1 kg",
    shelfLife: "6 Months",
    organicCertified: false,
    fssaiNumber: "",
  });

  // Food / Restaurant Adaptive State
  const [foodAttrs, setFoodAttrs] = useState<FoodAttributes>({
    prepTimeMinutes: 15,
    dietaryType: "Veg",
    spiceLevel: "Medium",
    servingSize: "1 Person",
    isCustomizable: true,
  });

  const [fashionCats, setFashionCats] = useState<FashionCategory[]>(FALLBACK_FASHION_CATEGORIES);

  useEffect(() => {
    fashionService.getFashionCategories().then((res) => {
      if (res && res.length > 0) setFashionCats(res);
    });
  }, []);

  const handleReturn = () => {
    if (location.pathname.startsWith("/admin")) {
      navigate("/admin/products");
    } else if (location.pathname.includes("/seller/")) {
      const slug = storeSlug || resolveActiveTenantSlug() || "style-thread";
      navigate(`/store/${slug}/seller/products`);
    } else {
      navigate("/productList");
    }
  };

  const [product, setProduct] = useState<Product>({
    productId: initialProduct?.productId || 0,
    sku: initialProduct?.sku || "",
    name: initialProduct?.name || "",
    description: initialProduct?.description || "",
    categoryId: initialProduct?.categoryId || 0,
    subcategoryId: initialProduct?.subcategoryId || null,
    gender: initialProduct?.gender || "Women",
    brandId: initialProduct?.brandId || 0,
    industryType: initialIndustry,
    basePrice: initialProduct?.basePrice || 0,
    costPrice: initialProduct?.costPrice || 0,
    listedOn: initialProduct?.listedOn || new Date().toISOString().slice(0, 10),
    listedBy: initialProduct?.listedBy || "Seller",
    fitId: initialProduct?.fitId || 0,
    fabricId: initialProduct?.fabricId || 0,
    sleeveId: initialProduct?.sleeveId || 0,
    reversible: initialProduct?.reversible || false,
    neckTypeId: initialProduct?.neckTypeId || 0,
    fabricCareId: initialProduct?.fabricCareId || 0,
    productVariants: initialProduct?.productVariants?.length
      ? initialProduct.productVariants.map((variant: ProductVariant) => ({
          productVariantId: variant.productVariantId || 0,
          productId: variant.productId || 0,
          variantSKU: variant.variantSKU || "",
          variantName: variant.variantName || "",
          colorId: variant.colorId || 0,
          price: variant.price || "",
          salePrice: variant.salePrice || "",
          costPrice: variant.costPrice || "",
          discount: variant.discount || 0,
          inventory: variant.inventory || "",
          image: variant.image || [""],
          productVariantSizes: variant.productVariantSizes || []
        }))
      : [
          {
            productVariantId: 0,
            productId: 0,
            variantSKU: "",
            variantName: "",
            colorId: 0,
            price: "",
            salePrice: "",
            costPrice: "",
            discount: 0,
            inventory: "",
            image: [""],
            productVariantSizes: []
          }
        ]
  });

  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number>(0);
  const dropdowns = useSelector((state: RootState) => {
    const list = state.addProducts.list;
    return Array.isArray(list) ? list[0] : list;
  });

  const getEmptyProduct = (): Product => ({
    productId: 0,
    sku: "",
    name: "",
    description: "",
    categoryId: 0,
    subcategoryId: null,
    gender: "Women",
    brandId: 0,
    industryType: industry,
    basePrice: 0,
    costPrice: 0,
    listedOn: new Date().toISOString().slice(0, 10),
    listedBy: "Seller",
    fitId: 0,
    fabricId: 0,
    sleeveId: 0,
    reversible: false,
    neckTypeId: 0,
    fabricCareId: 0,
    productVariants: [
      {
        productVariantId: 0,
        productId: 0,
        variantSKU: "",
        variantName: "",
        colorId: 0,
        price: 0,
        salePrice: 0,
        costPrice: 0,
        discount: 0,
        inventory: 0,
        image: [""],
        productVariantSizes: []
      }
    ]
  });

  // Sync industry if tenant updates
  useEffect(() => {
    if (tenant?.industryType && !initialProduct?.industryType) {
      setIndustry(tenant.industryType);
    }
  }, [tenant, initialProduct]);

  // Deserialize industry attributes if editing
  useEffect(() => {
    const rawAttrs = initialProduct?.industryAttributesJson;
    if (rawAttrs) {
      try {
        const parsed = JSON.parse(rawAttrs);
        if (industry === IndustryType.KiranaGrocery) {
          setKiranaAttrs((prev) => ({ ...prev, ...parsed }));
        } else if (industry === IndustryType.FoodRestaurant) {
          setFoodAttrs((prev) => ({ ...prev, ...parsed }));
        }
      } catch (err) {
        console.warn("Could not parse existing industryAttributesJson", err);
      }
    }
  }, [initialProduct, industry]);

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = event.target;
    const checked = (event.target as HTMLInputElement).checked;
    setProduct((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const addVariant = () => {
    setProduct((prev) => ({
      ...prev,
      productVariants: [
        ...prev.productVariants,
        {
          productVariantId: 0,
          productId: 0,
          variantSKU: "",
          variantName: "",
          colorId: 0,
          price: 0,
          salePrice: 0,
          costPrice: 0,
          discount: 0,
          inventory: 0,
          image: [""],
          productVariantSizes: []
        } as ProductVariant
      ]
    }));
    setSelectedVariantIndex(product.productVariants.length);
  };

  const deleteVariant = (index: number) => {
    if (product.productVariants.length > 1) {
      setProduct((prev) => ({
        ...prev,
        productVariants: prev.productVariants.filter((_, i) => i !== index)
      }));
      setSelectedVariantIndex(index > 0 ? index - 1 : 0);
    }
  };

  const updateVariant = (index: number, updatedVariant: ProductVariant) => {
    const updatedVariants = [...product.productVariants];
    updatedVariants[index] = updatedVariant;
    setProduct((prev) => ({ ...prev, productVariants: updatedVariants }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    if (loader) return;
    e.preventDefault();

    // ── Phase 6 Requirement: Enforce mandatory CostPrice > 0 for COGS ledger ──
    for (let i = 0; i < product.productVariants.length; i++) {
      const v = product.productVariants[i];
      const cost = Number(v.costPrice);
      if (!cost || cost <= 0) {
        showToast(
          "error",
          `Variant #${i + 1}: Cost Price (₹) is mandatory and must be greater than zero for accurate COGS ledger tracking.`
        );
        return;
      }
    }

    setLoading(true);

    try {
      const token = getStoredToken();
      const slug = storeSlug || resolveActiveTenantSlug();
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "https://localhost:44314";

      const targetId = product.productId || (id ? Number(id) : 0);
      const isEditing = Boolean(initialProduct || targetId > 0);
      const method = isEditing ? "PUT" : "POST";
      const url = isEditing && targetId > 0
        ? `${apiBaseUrl}/api/Products/${targetId}`
        : `${apiBaseUrl}/api/Products`;

      // Build industry-specific attributes payload
      let serializedIndustryAttrs: string | null = null;
      if (industry === IndustryType.KiranaGrocery) {
        serializedIndustryAttrs = JSON.stringify(kiranaAttrs);
      } else if (industry === IndustryType.FoodRestaurant) {
        serializedIndustryAttrs = JSON.stringify(foodAttrs);
      } else {
        serializedIndustryAttrs = JSON.stringify({
          fitId: product.fitId,
          fabricId: product.fabricId,
          sleeveId: product.sleeveId,
          neckTypeId: product.neckTypeId,
          fabricCareId: product.fabricCareId,
          reversible: product.reversible
        });
      }

      const primaryCostPrice = Number(product.productVariants[0]?.costPrice) || 0;
      const primaryBasePrice = Number(product.productVariants[0]?.price) || 0;

      const sanitizedProduct = {
        ...product,
        productId: targetId > 0 ? targetId : product.productId,
        industryType: industry,
        basePrice: primaryBasePrice,
        costPrice: primaryCostPrice,
        industryAttributesJson: serializedIndustryAttrs,
        productVariants: product.productVariants.map((v, idx) => ({
          ...v,
          variantSKU: v.variantSKU || `${product.sku}-V${idx + 1}`,
          price: Number(v.price) || 0,
          salePrice: Number(v.salePrice) || 0,
          costPrice: Number(v.costPrice) || 0,
          inventory: Number(v.inventory) || 0,
          discount: Number(v.discount) || 0,
          colorId: Number(v.colorId) || 0,
          productId: targetId > 0 ? targetId : (v.productId || product.productId)
        }))
      };

      const response = await axios({
        method,
        url,
        data: sanitizedProduct,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(slug ? { "X-Tenant-Slug": slug } : {})
        }
      });

      const resData = response.data;
      if (!resData || resData.success === false || resData.error) {
        const errorMsg = resData?.message || resData?.error || "Failed to save product.";
        showToast("error", errorMsg);
        return;
      }

      setProduct(getEmptyProduct());
      showToast(
        "success",
        isEditing
          ? "Product and variants updated successfully!"
          : "Product and initial inventory ledger recorded successfully!"
      );
      await dispatch(fetchProducts(undefined));
      handleReturn();
    } catch (error: any) {
      console.error("Error during API submission: ", error);
      const serverMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "An error occurred while submitting the form.";
      showToast("error", serverMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    dispatch(fetchDropdowns(undefined));
  }, [dispatch]);

  // Rehydrate product when directly navigating or refreshing /editProduct/:id
  useEffect(() => {
    if (!initialProduct && id) {
      if (Array.isArray(productsFromStore) && productsFromStore.length > 0) {
        const found = productsFromStore.find((p) => p.productId === Number(id));
        if (found) {
          if (found.industryType) setIndustry(found.industryType);
          setProduct({
            ...found,
            productVariants: found.productVariants?.length
              ? found.productVariants.map((variant: ProductVariant) => ({
                  productVariantId: variant.productVariantId || 0,
                  productId: variant.productId || 0,
                  variantSKU: variant.variantSKU || "",
                  variantName: variant.variantName || "",
                  colorId: variant.colorId || 0,
                  price: variant.price || 0,
                  salePrice: variant.salePrice || 0,
                  costPrice: variant.costPrice || 0,
                  discount: variant.discount || 0,
                  inventory: variant.inventory || 0,
                  image: variant.image || [""],
                  productVariantSizes: variant.productVariantSizes || []
                }))
              : getEmptyProduct().productVariants
          });
        }
      } else {
        dispatch(fetchProducts(undefined));
      }
    }
  }, [id, initialProduct, productsFromStore, dispatch]);

  return (
    <>
      {loader && (
        <div className="product-submission-loader" role="status" aria-live="polite">
          <Loader />
          <span>Saving product & verifying inventory ledger…</span>
        </div>
      )}

      <div className="ap-container">
        {/* ── Page Header ── */}
        <div className="ap-header">
          <button
            type="button"
            className="ap-back-btn"
            onClick={handleReturn}
          >
            <FaArrowLeft /> Back to Products
          </button>
          <div className="ap-header-title-row">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                <span
                  style={{
                    backgroundColor:
                      industry === IndustryType.KiranaGrocery
                        ? "#dcfce7"
                        : industry === IndustryType.FoodRestaurant
                        ? "#ffedd5"
                        : "#e0e7ff",
                    color:
                      industry === IndustryType.KiranaGrocery
                        ? "#15803d"
                        : industry === IndustryType.FoodRestaurant
                        ? "#c2410c"
                        : "#4338ca",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    padding: "3px 8px",
                    borderRadius: "4px",
                    letterSpacing: "0.04em",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  {industry === IndustryType.KiranaGrocery ? (
                    <>
                      <FaAppleAlt size={11} /> FRESHMART KIRANA & GROCERY
                    </>
                  ) : industry === IndustryType.FoodRestaurant ? (
                    <>
                      <FaUtensils size={11} /> FOODLY RESTAURANT & DINING
                    </>
                  ) : (
                    <>
                      <FaTshirt size={11} /> FASHOR CLOTHING & APPAREL
                    </>
                  )}
                </span>
                <span style={{ fontSize: "0.8rem", color: "#6b7280" }}>
                  • Dynamic Industry Engine
                </span>
              </div>
              <h2 className="ap-title">
                {initialProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <p className="ap-subtitle">
                Configure industry specifications, mandatory COGS cost price, and stock levels with immutable ledger logging.
              </p>
            </div>

            {/* Industry Selector Switcher */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "#f8fafc", padding: "6px 10px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#64748b" }}>Industry Mode:</span>
              <select
                value={industry}
                onChange={(e) => setIndustry(Number(e.target.value) as IndustryType)}
                style={{
                  padding: "4px 8px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "#1e293b",
                  backgroundColor: "#ffffff",
                  cursor: "pointer",
                }}
              >
                <option value={IndustryType.KiranaGrocery}>Kirana / Grocery</option>
                <option value={IndustryType.ClothingFashion}>Clothing / Fashion</option>
                <option value={IndustryType.FoodRestaurant}>Food / Restaurant</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── Form Body ── */}
        <form onSubmit={handleSubmit}>
          <div className="ap-grid">
            {/* ── Left Column: Basic Info & Specifications ── */}
            <div className="ap-col">
              {/* Card 1: Basic Information */}
              <div className="ap-card">
                <h3 className="ap-card-title">
                  <FaBox className="ap-card-icon" /> Basic Information
                </h3>
                <div className="ap-form-row">
                  <Input
                    label="SKU / Barcode Base"
                    placeholder={
                      industry === IndustryType.KiranaGrocery
                        ? "e.g. GR-LENTIL-01"
                        : industry === IndustryType.FoodRestaurant
                        ? "e.g. FD-PASTA-01"
                        : "e.g. ST-TSHIRT-001"
                    }
                    name="sku"
                    value={product.sku}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Product Name"
                    placeholder={
                      industry === IndustryType.KiranaGrocery
                        ? "e.g. Toor Dal (Polished) 1kg"
                        : industry === IndustryType.FoodRestaurant
                        ? "e.g. Gourmet Truffle Pasta"
                        : "e.g. Classic Cotton Crew Tee"
                    }
                    name="name"
                    value={product.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <FormGroup
                  label="Description"
                  placeholder={
                    industry === IndustryType.KiranaGrocery
                      ? "Describe freshness, origin, storage instructions, and health benefits..."
                      : industry === IndustryType.FoodRestaurant
                      ? "Describe flavor profile, ingredients, chef specialities, and preparation style..."
                      : "Enter detailed description of the clothing product…"
                  }
                  name="description"
                  value={product.description}
                  onChange={handleChange}
                  type="textarea"
                  required
                />
              </div>

              {/* Card 2: Categorization */}
              <div className="ap-card">
                <h3 className="ap-card-title">
                  <FaTags className="ap-card-icon" /> Category & Brand
                </h3>
                <div className="ap-form-row">
                  <FormGroup
                    label="Category"
                    name="categoryId"
                    value={product.categoryId}
                    onChange={handleChange}
                    options={dropdowns?.categories || []}
                    optionId="categoryId"
                    optionName="name"
                    type="select"
                  />
                  <FormGroup
                    label="Brand / Producer"
                    name="brandId"
                    value={product.brandId}
                    onChange={handleChange}
                    options={dropdowns?.brands || []}
                    optionId="brandId"
                    optionName="name"
                    type="select"
                  />
                </div>

                {industry === IndustryType.ClothingFashion && (
                  <div className="ap-form-row" style={{ marginTop: "1rem" }}>
                    <div className="inputContainer">
                      <label className="inputLabel">Target Gender / Audience</label>
                      <select
                        className="customDrodown"
                        name="gender"
                        value={product.gender || "Women"}
                        onChange={handleChange}
                      >
                        <option value="Women">Women</option>
                        <option value="Men">Men</option>
                        <option value="Kids">Kids</option>
                        <option value="Baby">Baby</option>
                        <option value="Unisex">Unisex</option>
                      </select>
                    </div>

                    <div className="inputContainer">
                      <label className="inputLabel">Fashion Subcategory (Marketplace Section)</label>
                      <select
                        className="customDrodown"
                        name="subcategoryId"
                        value={product.subcategoryId || 0}
                        onChange={(e) =>
                          setProduct((prev) => ({
                            ...prev,
                            subcategoryId: Number(e.target.value) || null,
                          }))
                        }
                      >
                        <option value="0">-- Select Fashion Subcategory --</option>
                        {fashionCats
                          .flatMap((c) =>
                            c.subcategories.map((s) => ({
                              ...s,
                              parentName: c.categoryName,
                            }))
                          )
                          .map((sub) => (
                            <option key={sub.categoryId} value={sub.categoryId}>
                              {sub.parentName} › {sub.categoryName}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* ── Card 3: Dynamic Adaptive Specifications ── */}
              {industry === IndustryType.KiranaGrocery ? (
                /* KIRANA / GROCERY ADAPTIVE CARD */
                <div className="ap-card" style={{ borderLeft: "4px solid #16a34a" }}>
                  <h3 className="ap-card-title" style={{ color: "#15803d" }}>
                    <FaAppleAlt className="ap-card-icon" /> Kirana & Grocery Specifications
                  </h3>
                  <div className="ap-form-row">
                    <div className="inputContainer">
                      <label className="inputLabel">Unit of Measure *</label>
                      <select
                        className="customDrodown"
                        value={kiranaAttrs.unitOfMeasure}
                        onChange={(e) =>
                          setKiranaAttrs((prev) => ({ ...prev, unitOfMeasure: e.target.value }))
                        }
                      >
                        <option value="kg">Kilogram (kg)</option>
                        <option value="g">Gram (g)</option>
                        <option value="L">Litre (L)</option>
                        <option value="ml">Millilitre (ml)</option>
                        <option value="packet">Packet (pkt)</option>
                        <option value="piece">Piece (pc)</option>
                        <option value="box">Box</option>
                      </select>
                    </div>

                    <div className="inputContainer">
                      <label className="inputLabel">Pack Size / Net Weight *</label>
                      <input
                        className="customInput"
                        placeholder="e.g. 500 g, 1 kg, 5 Litres"
                        value={kiranaAttrs.packSize}
                        onChange={(e) =>
                          setKiranaAttrs((prev) => ({ ...prev, packSize: e.target.value }))
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="ap-form-row">
                    <div className="inputContainer">
                      <label className="inputLabel">Shelf Life / Expiry Duration</label>
                      <input
                        className="customInput"
                        placeholder="e.g. 6 Months from packaging"
                        value={kiranaAttrs.shelfLife}
                        onChange={(e) =>
                          setKiranaAttrs((prev) => ({ ...prev, shelfLife: e.target.value }))
                        }
                      />
                    </div>

                    <div className="inputContainer">
                      <label className="inputLabel">FSSAI License / Compliance #</label>
                      <input
                        className="customInput"
                        placeholder="e.g. 10019043002540"
                        value={kiranaAttrs.fssaiNumber}
                        onChange={(e) =>
                          setKiranaAttrs((prev) => ({ ...prev, fssaiNumber: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="inputContainer" style={{ marginTop: "0.5rem" }}>
                    <label className="ap-checkbox-wrapper">
                      <input
                        type="checkbox"
                        checked={kiranaAttrs.organicCertified}
                        onChange={(e) =>
                          setKiranaAttrs((prev) => ({ ...prev, organicCertified: e.target.checked }))
                        }
                        className="ap-checkbox-input"
                      />
                      <span className="ap-checkbox-label">
                        <FaLeaf style={{ color: "#16a34a", marginRight: "4px" }} /> Certified Organic / Pesticide-free Produce
                      </span>
                    </label>
                  </div>
                </div>
              ) : industry === IndustryType.FoodRestaurant ? (
                /* FOOD / RESTAURANT ADAPTIVE CARD */
                <div className="ap-card" style={{ borderLeft: "4px solid #ea580c" }}>
                  <h3 className="ap-card-title" style={{ color: "#c2410c" }}>
                    <FaUtensils className="ap-card-icon" /> Kitchen & Dining Specifications
                  </h3>
                  <div className="ap-form-row">
                    <div className="inputContainer">
                      <label className="inputLabel" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                        <FaClock size={12} /> Prep Time (Minutes) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="180"
                        className="customInput"
                        placeholder="e.g. 15"
                        value={foodAttrs.prepTimeMinutes}
                        onChange={(e) =>
                          setFoodAttrs((prev) => ({ ...prev, prepTimeMinutes: Number(e.target.value) || 15 }))
                        }
                        required
                      />
                    </div>

                    <div className="inputContainer">
                      <label className="inputLabel">Dietary Classification *</label>
                      <select
                        className="customDrodown"
                        value={foodAttrs.dietaryType}
                        onChange={(e) =>
                          setFoodAttrs((prev) => ({
                            ...prev,
                            dietaryType: e.target.value as FoodAttributes["dietaryType"],
                          }))
                        }
                      >
                        <option value="Veg">🟢 Pure Vegetarian</option>
                        <option value="Non-Veg">🔴 Non-Vegetarian</option>
                        <option value="Vegan">🌱 100% Plant-Based Vegan</option>
                        <option value="Egg">🟡 Contains Egg</option>
                      </select>
                    </div>
                  </div>

                  <div className="ap-form-row">
                    <div className="inputContainer">
                      <label className="inputLabel">Spice Level</label>
                      <select
                        className="customDrodown"
                        value={foodAttrs.spiceLevel}
                        onChange={(e) =>
                          setFoodAttrs((prev) => ({
                            ...prev,
                            spiceLevel: e.target.value as FoodAttributes["spiceLevel"],
                          }))
                        }
                      >
                        <option value="Mild">Mild / Zero Heat</option>
                        <option value="Medium">Medium Spice</option>
                        <option value="Spicy">Hot & Spicy 🌶️</option>
                        <option value="Extra Hot">Extra Fiery 🌶️🌶️🌶️</option>
                      </select>
                    </div>

                    <div className="inputContainer">
                      <label className="inputLabel">Portion Size</label>
                      <select
                        className="customDrodown"
                        value={foodAttrs.servingSize}
                        onChange={(e) =>
                          setFoodAttrs((prev) => ({ ...prev, servingSize: e.target.value }))
                        }
                      >
                        <option value="1 Person">Single Serving (1 Person)</option>
                        <option value="2 Persons">Sharing (2 Persons)</option>
                        <option value="Family Pack">Family / Platter (3-4 Persons)</option>
                      </select>
                    </div>
                  </div>

                  <div className="inputContainer" style={{ marginTop: "0.5rem" }}>
                    <label className="ap-checkbox-wrapper">
                      <input
                        type="checkbox"
                        checked={foodAttrs.isCustomizable}
                        onChange={(e) =>
                          setFoodAttrs((prev) => ({ ...prev, isCustomizable: e.target.checked }))
                        }
                        className="ap-checkbox-input"
                      />
                      <span className="ap-checkbox-label">
                        Allow Customer Customizations (Extra Cheese, Spice adjustments, No Onions)
                      </span>
                    </label>
                  </div>
                </div>
              ) : (
                /* CLOTHING / FASHION SPECIFICATIONS CARD */
                <div className="ap-card" style={{ borderLeft: "4px solid #4f46e5" }}>
                  <h3 className="ap-card-title" style={{ color: "#4338ca" }}>
                    <FaSlidersH className="ap-card-icon" /> Fabric & Fit Specifications
                  </h3>
                  <div className="ap-form-row">
                    <FormGroup
                      label="Fit"
                      name="fitId"
                      value={product.fitId}
                      onChange={handleChange}
                      options={dropdowns?.fits || []}
                      optionId="fitId"
                      optionName="fitName"
                      type="select"
                    />
                    <FormGroup
                      label="Fabric"
                      name="fabricId"
                      value={product.fabricId}
                      onChange={handleChange}
                      options={dropdowns?.fabrics || []}
                      optionId="fabricId"
                      optionName="fabricName"
                      type="select"
                    />
                  </div>

                  <div className="ap-form-row">
                    <FormGroup
                      label="Sleeve"
                      name="sleeveId"
                      value={product.sleeveId}
                      onChange={handleChange}
                      options={dropdowns?.sleeves || []}
                      optionId="sleeveId"
                      optionName="sleeveType"
                      type="select"
                    />
                    <FormGroup
                      label="Neck Type"
                      name="neckTypeId"
                      value={product.neckTypeId}
                      onChange={handleChange}
                      options={dropdowns?.neckTypes || []}
                      optionId="neckTypeId"
                      optionName="neckTypeName"
                      type="select"
                    />
                  </div>

                  <div className="ap-form-row">
                    <FormGroup
                      label="Fabric Care"
                      name="fabricCareId"
                      value={product.fabricCareId}
                      onChange={handleChange}
                      options={dropdowns?.fabricCares || []}
                      optionId="fabricCareId"
                      optionName="careInstructions"
                      type="select"
                    />
                    <div className="inputContainer">
                      <label className="inputLabel">Reversible Feature</label>
                      <label className="ap-checkbox-wrapper">
                        <input
                          type="checkbox"
                          name="reversible"
                          checked={product.reversible}
                          onChange={handleChange}
                          className="ap-checkbox-input"
                        />
                        <span className="ap-checkbox-label">
                          This item is reversible
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── Right Column: Variants, Pricing & COGS Ledger Tracking ── */}
            <div className="ap-col">
              <ProductVariantsList
                productVariants={product.productVariants}
                selectedVariantIndex={selectedVariantIndex}
                setSelectedVariantIndex={setSelectedVariantIndex}
                addVariant={addVariant}
                deleteVariant={deleteVariant}
                updateVariant={updateVariant}
              />
            </div>
          </div>

          {/* ── Sticky Action Footer Bar ── */}
          <div className="ap-action-bar">
            <button
              type="button"
              className="ap-cancel-btn"
              onClick={handleReturn}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ap-submit-btn"
              disabled={loader}
            >
              {loader ? (
                <>
                  <FaSpinner className="spin" /> Saving & Recording Ledger…
                </>
              ) : (
                <>
                  <FaCheck /> {initialProduct ? "Update Product" : "Save Product & Stock In"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default AddProduct;
