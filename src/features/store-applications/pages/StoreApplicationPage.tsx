import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaArrowLeft,
  FaCheck,
  FaCheckCircle,
  FaSpinner,
  FaCopy,
  FaSearch,
  FaCalendarAlt,
  FaVideo,
} from "react-icons/fa";
import { toast } from "react-toastify";
import { apiClient } from "../../../Services/apiClient";
import {
  checkSlugAvailability,
  submitStoreApplication,
} from "../../../Services/tenantService";
import { CreateStoreRequestDto, StoreRequest } from "../../../Types/Interface/ITenant";
import fashionService, { FALLBACK_FASHION_CATEGORIES } from "../../../Services/fashionService";
import { FashionCategory } from "../../../Types/Interface/IFashionMarketplace";
import "./StoreApplicationPage.css";

interface AvailableSlot {
  slotId: string;
  startTime: string;
  endTime: string;
  label: string;
}

interface DemoBookingResponse {
  bookingId: number;
  referenceNumber: string;
  businessName: string;
  scheduledDate: string;
  scheduledStartTime: string;
  scheduledEndTime: string;
  meetingFormat: string;
  meetingLink: string;
  status: string;
}

const StoreApplicationPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedRequest, setSubmittedRequest] = useState<StoreRequest | null>(null);
  const [copiedRef, setCopiedRef] = useState<boolean>(false);

  // Demo Booking State
  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split("T")[0] // Tomorrow
  );
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [meetingFormat, setMeetingFormat] = useState<string>("GoogleMeet");
  const [demoNotes, setDemoNotes] = useState<string>("");
  const [isBookingDemo, setIsBookingDemo] = useState<boolean>(false);
  const [confirmedBooking, setConfirmedBooking] = useState<DemoBookingResponse | null>(null);

  // Form Fields
  const [fashionCategories, setFashionCategories] = useState<FashionCategory[]>(FALLBACK_FASHION_CATEGORIES);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([1, 7]); // default Women & Ethnic Wear

  const [formData, setFormData] = useState<CreateStoreRequestDto>({
    businessName: "",
    businessCategory: "Kirana / Grocery Store",
    taxIdOrRegistrationNumber: "",
    businessAddress: "",
    websiteOrSocialUrl: "",
    estimatedInventoryScale: "100 - 500 SKUs",
    storeName: "",
    desiredSlug: "",
    customDomain: "",
    logoUrl: "",
    businessDescription: "",
    ownerFirstName: "",
    ownerLastName: "",
    contactEmail: "",
    contactPhone: "",
  });

  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);

  // Slug Availability State
  const [slugStatus, setSlugStatus] = useState<{
    checking: boolean;
    available: boolean | null;
    message: string;
  }>({
    checking: false,
    available: null,
    message: "",
  });

  const sanitizeSlug = (val: string) => {
    return val
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Live Slug Check
  const verifySlug = useCallback(async (slugToCheck: string) => {
    if (!slugToCheck || slugToCheck.length < 3) {
      setSlugStatus({
        checking: false,
        available: null,
        message: "Slug must be at least 3 characters long.",
      });
      return;
    }

    setSlugStatus({ checking: true, available: null, message: "Checking availability..." });
    try {
      const res = await checkSlugAvailability(slugToCheck);
      setSlugStatus({
        checking: false,
        available: res.available,
        message: res.available ? "Slug is available!" : res.reason || "Slug is taken.",
      });
    } catch {
      setSlugStatus({
        checking: false,
        available: null,
        message: "Unable to verify slug right now.",
      });
    }
  }, []);

  useEffect(() => {
    if (!formData.desiredSlug || currentStep !== 2) return;
    const timer = setTimeout(() => {
      verifySlug(formData.desiredSlug);
    }, 450);
    return () => clearTimeout(timer);
  }, [formData.desiredSlug, currentStep, verifySlug]);

  // Load fashion categories for selling categories selection
  useEffect(() => {
    fashionService.getFashionCategories().then((res) => {
      if (res && res.length > 0) {
        setFashionCategories(res);
      }
    });
  }, []);

  const toggleCategorySelection = (categoryId: number) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
    );
  };

  const handleSelectAllCategories = () => {
    setSelectedCategoryIds(fashionCategories.map((c) => c.categoryId));
  };

  const handleClearCategorySelection = () => {
    setSelectedCategoryIds([]);
  };

  // Load available demo slots
  useEffect(() => {
    if (submittedRequest) {
      apiClient
        .get<AvailableSlot[]>("/api/demo-bookings/available-slots", { params: { date: selectedDate } })
        .then((res) => {
          if (res.data) {
            setAvailableSlots(res.data);
            if (res.data.length > 0) {
              setSelectedSlot(res.data[0].slotId);
            }
          }
        })
        .catch(() => {
          // Fallback slots if API is loading
          setAvailableSlots([
            { slotId: "slot-1000", startTime: "10:00:00", endTime: "10:45:00", label: "10:00 AM – 10:45 AM" },
            { slotId: "slot-1130", startTime: "11:30:00", endTime: "12:15:00", label: "11:30 AM – 12:15 PM" },
            { slotId: "slot-1400", startTime: "14:00:00", endTime: "14:45:00", label: "02:00 PM – 02:45 PM" },
            { slotId: "slot-1530", startTime: "15:30:00", endTime: "16:15:00", label: "03:30 PM – 04:15 PM" },
          ]);
        });
    }
  }, [submittedRequest, selectedDate]);

  // Auto-generate slug from store name if desiredSlug is empty
  const handleStoreNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setFormData((prev) => {
      const autoSlug =
        !prev.desiredSlug || prev.desiredSlug === sanitizeSlug(prev.storeName)
          ? sanitizeSlug(name)
          : prev.desiredSlug;
      return {
        ...prev,
        storeName: name,
        desiredSlug: autoSlug,
      };
    });
  };

  // Step Nav Validations
  const validateStep1 = () => {
    if (!formData.businessName.trim()) {
      toast.error("Please enter your legal or trading business name.");
      return false;
    }
    if (!formData.businessCategory.trim()) {
      toast.error("Please choose a primary business category.");
      return false;
    }
    if (
      formData.businessCategory === "Clothing / Fashion Boutique" &&
      selectedCategoryIds.length === 0
    ) {
      toast.error("Please select at least one selling category for your fashion store.");
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.storeName.trim()) {
      toast.error("Please specify your public storefront name.");
      return false;
    }
    if (!formData.desiredSlug.trim() || formData.desiredSlug.length < 3) {
      toast.error("Please provide a valid store slug (at least 3 characters).");
      return false;
    }
    if (slugStatus.available === false) {
      toast.error("The selected store slug is not available. Please choose another one.");
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (!formData.ownerFirstName.trim() || !formData.ownerLastName.trim()) {
      toast.error("Please enter the primary owner/representative name.");
      return false;
    }
    if (!formData.contactEmail.trim() || !formData.contactEmail.includes("@")) {
      toast.error("Please enter a valid business contact email.");
      return false;
    }
    if (!formData.contactPhone.trim()) {
      toast.error("Please enter a valid contact phone number.");
      return false;
    }
    if (!acceptedTerms) {
      toast.error("Please accept the DukaanOnline platform terms and seller policies.");
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep3()) return;

    setIsSubmitting(true);
    try {
      const payload: CreateStoreRequestDto = {
        ...formData,
        selectedCategoryIds:
          formData.businessCategory === "Clothing / Fashion Boutique"
            ? selectedCategoryIds
            : undefined,
        selectedSellingCategoriesJson:
          formData.businessCategory === "Clothing / Fashion Boutique"
            ? JSON.stringify(selectedCategoryIds)
            : undefined,
      };

      const response = await submitStoreApplication(payload);
      setSubmittedRequest(response);
      toast.success("Store application submitted successfully! Now schedule your consultation demo.");
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        "Failed to submit application. Please check your inputs and try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBookDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittedRequest?.referenceNumber) return;

    const slotObj = availableSlots.find((s) => s.slotId === selectedSlot) || availableSlots[0];

    setIsBookingDemo(true);
    try {
      const res = await apiClient.post<DemoBookingResponse>("/api/demo-bookings", {
        referenceNumber: submittedRequest.referenceNumber,
        scheduledDate: selectedDate,
        scheduledStartTime: slotObj?.startTime || "11:00:00",
        scheduledEndTime: slotObj?.endTime || "11:45:00",
        meetingFormat,
        notes: demoNotes,
      });

      setConfirmedBooking(res.data);
      toast.success("Consultation demo call booked successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to book demo. Please try again.");
    } finally {
      setIsBookingDemo(false);
    }
  };

  const copyReferenceToClipboard = () => {
    if (!submittedRequest?.referenceNumber) return;
    navigator.clipboard.writeText(submittedRequest.referenceNumber);
    setCopiedRef(true);
    toast.info("Reference number copied to clipboard!");
    setTimeout(() => setCopiedRef(false), 2500);
  };

  return (
    <div className="store-application-page">
      <div className="application-wrapper">
        {/* Header */}
        <div className="application-header">
          <h1>Register Your Online Store</h1>
          <p>
            Join independent merchants scaling on DukaanOnline. Fill out your business credentials
            below to receive approval, consult with our Super Admin, and get your dedicated store.
          </p>
        </div>

        {/* Stepper Navigation (Only when not submitted) */}
        {!submittedRequest && (
          <div className="stepper-nav">
            <div className={`step-item ${currentStep === 1 ? "active" : currentStep > 1 ? "completed" : ""}`}>
              <div className="step-circle">{currentStep > 1 ? <FaCheck /> : "1"}</div>
              <span className="step-label">Business Category</span>
            </div>

            <div className={`step-item ${currentStep === 2 ? "active" : currentStep > 2 ? "completed" : ""}`}>
              <div className="step-circle">{currentStep > 2 ? <FaCheck /> : "2"}</div>
              <span className="step-label">Store Identity</span>
            </div>

            <div className={`step-item ${currentStep === 3 ? "active" : ""}`}>
              <div className="step-circle">3</div>
              <span className="step-label">Owner Contact</span>
            </div>
          </div>
        )}

        {/* Application Card */}
        <div className="application-card">
          {submittedRequest ? (
            /* Post-Submission View: Reference + Consultation Demo Scheduler */
            <div className="application-success-card">
              <div className="success-icon-badge">
                <FaCheck />
              </div>
              <h2>Application Submitted Successfully!</h2>
              <p className="subtitle">
                Thank you, <strong>{submittedRequest.ownerFirstName}</strong>. Your storefront
                application for <strong>{submittedRequest.storeName}</strong> has been logged in
                our approval queue.
              </p>

              <div className="reference-display-box">
                <div className="ref-row">
                  <span className="ref-label">Reference Number:</span>
                  <span className="ref-val">{submittedRequest.referenceNumber}</span>
                </div>
                <div className="ref-row">
                  <span className="ref-label">Target Storefront URL:</span>
                  <span className="ref-val slug-text">/store/{submittedRequest.desiredSlug}</span>
                </div>
                <div className="ref-row">
                  <span className="ref-label">Status:</span>
                  <span className="ref-val" style={{ color: "#d97706", fontWeight: 700 }}>
                    {confirmedBooking ? "Demo Scheduled" : "Pending Review"}
                  </span>
                </div>
                <div className="ref-row">
                  <span className="ref-label">Contact Email:</span>
                  <span className="ref-val slug-text">{submittedRequest.contactEmail}</span>
                </div>
              </div>

              {/* Consultation Demo Booking Card (Section 5 Requirement) */}
              {!confirmedBooking ? (
                <div
                  style={{
                    marginTop: "2rem",
                    padding: "1.75rem",
                    backgroundColor: "#f0fdfa",
                    border: "1px solid #99f6e4",
                    borderRadius: "0.75rem",
                    textAlign: "left",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.5rem" }}>
                    <FaCalendarAlt style={{ color: "#0d9488", fontSize: "1.25rem" }} />
                    <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "#115e59", margin: 0 }}>
                      Schedule Your 1-on-1 Consultation Demo
                    </h3>
                  </div>
                  <p style={{ color: "#475569", fontSize: "0.92rem", marginBottom: "1.25rem", lineHeight: 1.6 }}>
                    Book a live video consultation with our Super Admin to discuss your product catalog,
                    payment gateway setup, and preview the recommended storefront template for your industry.
                  </p>

                  <form onSubmit={handleBookDemo}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.4rem" }}>
                          Preferred Date
                        </label>
                        <input
                          type="date"
                          value={selectedDate}
                          min={new Date().toISOString().split("T")[0]}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="form-input"
                          required
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.4rem" }}>
                          Time Slot
                        </label>
                        <select
                          value={selectedSlot}
                          onChange={(e) => setSelectedSlot(e.target.value)}
                          className="form-select"
                          required
                        >
                          {availableSlots.map((s) => (
                            <option key={s.slotId} value={s.slotId}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.4rem" }}>
                          Meeting Format
                        </label>
                        <select
                          value={meetingFormat}
                          onChange={(e) => setMeetingFormat(e.target.value)}
                          className="form-select"
                        >
                          <option value="GoogleMeet">Google Meet (Video Call)</option>
                          <option value="PhoneCall">Direct Phone Call</option>
                          <option value="WhatsApp">WhatsApp Consultation</option>
                        </select>
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.4rem" }}>
                          Special Notes (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Discuss grocery unit pricing & delivery slots"
                          value={demoNotes}
                          onChange={(e) => setDemoNotes(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isBookingDemo}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        backgroundColor: "#0d9488",
                        color: "#ffffff",
                        padding: "0.75rem 1.5rem",
                        borderRadius: "0.5rem",
                        fontWeight: 600,
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      {isBookingDemo ? (
                        <>
                          <FaSpinner className="fa-spin" /> Scheduling Call...
                        </>
                      ) : (
                        <>
                          <FaCalendarAlt /> Confirm Consultation Demo
                        </>
                      )}
                    </button>
                  </form>
                </div>
              ) : (
                <div
                  style={{
                    marginTop: "2rem",
                    padding: "1.5rem",
                    backgroundColor: "#f0fdf4",
                    border: "1px solid #86efac",
                    borderRadius: "0.75rem",
                    textAlign: "left",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem", color: "#166534" }}>
                    <FaCheckCircle size={18} />
                    <h3 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0 }}>Consultation Demo Confirmed!</h3>
                  </div>
                  <p style={{ color: "#166534", fontSize: "0.95rem", margin: "0 0 1rem" }}>
                    We look forward to meeting with you on <strong>{confirmedBooking.scheduledDate.split("T")[0]}</strong> at{" "}
                    <strong>{confirmedBooking.scheduledStartTime} IST</strong>.
                  </p>
                  <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                    <a
                      href={confirmedBooking.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.4rem",
                        backgroundColor: "#16a34a",
                        color: "#ffffff",
                        padding: "0.5rem 1rem",
                        borderRadius: "0.375rem",
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        textDecoration: "none",
                      }}
                    >
                      <FaVideo /> Open Meeting Link
                    </a>
                  </div>
                </div>
              )}

              <div className="success-actions" style={{ marginTop: "2rem" }}>
                <button type="button" className="btn-wizard-prev" onClick={copyReferenceToClipboard}>
                  <FaCopy /> {copiedRef ? "Copied!" : "Copy Reference Number"}
                </button>
                <Link
                  to={`/apply/status?ref=${encodeURIComponent(
                    submittedRequest.referenceNumber
                  )}&email=${encodeURIComponent(submittedRequest.contactEmail)}`}
                  className="btn-wizard-next"
                >
                  <FaSearch /> Track Application Status
                </Link>
              </div>
            </div>
          ) : (
            /* Multi-Step Application Form */
            <form onSubmit={handleSubmit} noValidate>
              {/* STEP 1: Business Category & Profile */}
              {currentStep === 1 && (
                <div className="step-pane">
                  <div className="step-pane-header">
                    <h2>Step 1: Business Profile & Industry Category</h2>
                    <p>Tell us about your business so we can recommend the ideal storefront template.</p>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label htmlFor="businessName">
                        Business / Trade Name <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        id="businessName"
                        name="businessName"
                        className="form-input"
                        placeholder="e.g. Sharma Provision Store or Royal Boutique"
                        value={formData.businessName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="businessCategory">
                        Business Category <span className="required">*</span>
                      </label>
                      <select
                        id="businessCategory"
                        name="businessCategory"
                        className="form-select"
                        value={formData.businessCategory}
                        onChange={handleInputChange}
                      >
                        <option value="Kirana / Grocery Store">Kirana / Grocery Store (FreshMart Pattern)</option>
                        <option value="Clothing / Fashion Boutique">Clothing / Fashion Boutique (FASHOR Pattern)</option>
                        <option value="Food / Restaurant Business">Food / Restaurant Business (FOODLY Pattern)</option>
                        <option value="Electronics & Home Appliances">Electronics & Home Appliances</option>
                        <option value="Pharmacy & Healthcare Store">Pharmacy & Healthcare Store</option>
                        <option value="Hardware, Paints & Sanitary">Hardware, Paints & Sanitary</option>
                        <option value="Other Local Retail Business">Other Local Retail Business</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label htmlFor="taxIdOrRegistrationNumber">
                        Tax ID / GSTIN / Trade License (Optional)
                      </label>
                      <input
                        type="text"
                        id="taxIdOrRegistrationNumber"
                        name="taxIdOrRegistrationNumber"
                        className="form-input"
                        placeholder="e.g. 29ABCDE1234F1Z5 or Registration Number"
                        value={formData.taxIdOrRegistrationNumber || ""}
                        onChange={handleInputChange}
                      />
                      <span className="form-hint">Enables 18% GST input tax credit on your platform invoices.</span>
                    </div>

                    <div className="form-group">
                      <label htmlFor="estimatedInventoryScale">Estimated Number of Products</label>
                      <select
                        id="estimatedInventoryScale"
                        name="estimatedInventoryScale"
                        className="form-select"
                        value={formData.estimatedInventoryScale || "100 - 500 SKUs"}
                        onChange={handleInputChange}
                      >
                        <option value="Under 50 SKUs">Under 50 Products (Small Store)</option>
                        <option value="50 - 200 SKUs">50 - 200 Products (Standard Retailer)</option>
                        <option value="200 - 1000 SKUs">200 - 1,000 Products (Supermarket / Catalog)</option>
                        <option value="1000+ SKUs">1,000+ Products (Enterprise Scale)</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="businessAddress">Physical Shop / Office Address</label>
                    <textarea
                      id="businessAddress"
                      name="businessAddress"
                      className="form-textarea"
                      placeholder="Shop Number, Market/Street, City, State, Pincode"
                      value={formData.businessAddress || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="businessDescription">Brief Description of Your Products & Business</label>
                    <textarea
                      id="businessDescription"
                      name="businessDescription"
                      className="form-textarea"
                      placeholder="e.g. Daily grocery delivery serving Sector 14 with fresh fruits and provisions."
                      value={formData.businessDescription || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* SECTION: Select Your Selling Categories (Unified Fashion Marketplace) */}
                  {formData.businessCategory === "Clothing / Fashion Boutique" && (
                    <div
                      style={{
                        marginTop: "1.5rem",
                        padding: "1.5rem",
                        backgroundColor: "#fff1f2",
                        border: "1px solid #fecdd3",
                        borderRadius: "0.75rem",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "0.5rem",
                          marginBottom: "0.75rem",
                        }}
                      >
                        <div>
                          <h3
                            style={{
                              fontSize: "1.1rem",
                              fontWeight: 700,
                              color: "#9f1239",
                              margin: "0 0 0.25rem",
                            }}
                          >
                            Select Your Selling Categories <span className="required">*</span>
                          </h3>
                          <p style={{ color: "#881337", fontSize: "0.85rem", margin: 0 }}>
                            Choose all fashion categories your store will offer. Your store and products will automatically appear in these sections on the Fashion Marketplace.
                          </p>
                        </div>
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button
                            type="button"
                            onClick={handleSelectAllCategories}
                            style={{
                              fontSize: "0.78rem",
                              padding: "0.35rem 0.75rem",
                              borderRadius: "0.375rem",
                              border: "1px solid #fda4af",
                              backgroundColor: "#ffffff",
                              color: "#be123c",
                              cursor: "pointer",
                              fontWeight: 600,
                            }}
                          >
                            Select All
                          </button>
                          <button
                            type="button"
                            onClick={handleClearCategorySelection}
                            style={{
                              fontSize: "0.78rem",
                              padding: "0.35rem 0.75rem",
                              borderRadius: "0.375rem",
                              border: "1px solid #fda4af",
                              backgroundColor: "#ffffff",
                              color: "#64748b",
                              cursor: "pointer",
                              fontWeight: 600,
                            }}
                          >
                            Clear
                          </button>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
                          gap: "0.75rem",
                          marginTop: "1rem",
                        }}
                      >
                        {fashionCategories.map((cat) => {
                          const isSelected = selectedCategoryIds.includes(cat.categoryId);
                          return (
                            <div
                              key={cat.categoryId}
                              onClick={() => toggleCategorySelection(cat.categoryId)}
                              style={{
                                padding: "0.85rem",
                                borderRadius: "0.5rem",
                                border: `2px solid ${isSelected ? "#e11d48" : "#e2e8f0"}`,
                                backgroundColor: isSelected ? "#ffffff" : "#fdf2f8",
                                cursor: "pointer",
                                transition: "all 0.15s ease",
                                boxShadow: isSelected ? "0 2px 8px rgba(225, 29, 72, 0.12)" : "none",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  marginBottom: "0.35rem",
                                }}
                              >
                                <span style={{ fontSize: "1.35rem" }}>{cat.icon || "👗"}</span>
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => {}} // handled by parent onClick
                                  style={{ accentColor: "#e11d48", cursor: "pointer", width: 16, height: 16 }}
                                />
                              </div>
                              <div
                                style={{
                                  fontWeight: 700,
                                  fontSize: "0.9rem",
                                  color: isSelected ? "#9f1239" : "#1e293b",
                                  marginBottom: "0.25rem",
                                }}
                              >
                                {cat.categoryName}
                              </div>
                              {cat.subcategories && cat.subcategories.length > 0 && (
                                <div style={{ fontSize: "0.72rem", color: "#64748b", lineHeight: 1.3 }}>
                                  {cat.subcategories.slice(0, 3).map((s) => s.categoryName).join(", ")}
                                  {cat.subcategories.length > 3 && ` +${cat.subcategories.length - 3} more`}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div
                        style={{
                          marginTop: "0.85rem",
                          fontSize: "0.85rem",
                          color: selectedCategoryIds.length > 0 ? "#15803d" : "#b91c1c",
                          fontWeight: 600,
                        }}
                      >
                        {selectedCategoryIds.length > 0 ? (
                          `✓ ${selectedCategoryIds.length} categories selected for your store setup.`
                        ) : (
                          `⚠ At least 1 selling category is required for clothing & fashion stores.`
                        )}
                      </div>
                    </div>
                  )}

                  <div className="wizard-actions">
                    <Link to="/" className="btn-wizard-prev">
                      Cancel
                    </Link>
                    <button type="button" className="btn-wizard-next" onClick={handleNext}>
                      Continue to Store Identity <FaArrowRight />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Storefront Identity & Slug */}
              {currentStep === 2 && (
                <div className="step-pane">
                  <div className="step-pane-header">
                    <h2>Step 2: Storefront Name & Website Link</h2>
                    <p>Customize how customers will see and access your online store.</p>
                  </div>

                  <div className="form-group">
                    <label htmlFor="storeName">
                      Public Storefront Name <span className="required">*</span>
                    </label>
                    <input
                      type="text"
                      id="storeName"
                      name="storeName"
                      className="form-input"
                      placeholder="e.g. FreshMart Groceries or Royal Threads"
                      value={formData.storeName}
                      onChange={handleStoreNameChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="desiredSlug">
                      Desired Store URL Slug <span className="required">*</span>
                    </label>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <span
                        style={{
                          padding: "0.75rem 1rem",
                          backgroundColor: "#f1f5f9",
                          border: "1px solid #cbd5e1",
                          borderRight: "none",
                          borderRadius: "0.5rem 0 0 0.5rem",
                          color: "#64748b",
                          fontSize: "0.9rem",
                        }}
                      >
                        dukaanonline.com/store/
                      </span>
                      <input
                        type="text"
                        id="desiredSlug"
                        name="desiredSlug"
                        className="form-input"
                        style={{ borderRadius: "0 0.5rem 0.5rem 0" }}
                        placeholder="your-shop-name"
                        value={formData.desiredSlug}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            desiredSlug: sanitizeSlug(e.target.value),
                          }))
                        }
                        required
                      />
                    </div>
                    {slugStatus.message && (
                      <span
                        className="form-hint"
                        style={{
                          color: slugStatus.available === true ? "#16a34a" : slugStatus.available === false ? "#dc2626" : "#64748b",
                          fontWeight: 500,
                        }}
                      >
                        {slugStatus.message}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="customDomain">Custom Domain (Optional)</label>
                    <input
                      type="text"
                      id="customDomain"
                      name="customDomain"
                      className="form-input"
                      placeholder="e.g. www.freshmart.in"
                      value={formData.customDomain || ""}
                      onChange={handleInputChange}
                    />
                    <span className="form-hint">You can connect your own domain after onboarding approval.</span>
                  </div>

                  <div className="form-group">
                    <label htmlFor="logoUrl">Brand Logo URL (Optional)</label>
                    <input
                      type="url"
                      id="logoUrl"
                      name="logoUrl"
                      className="form-input"
                      placeholder="e.g. https://... or /assets/brands/.../logo.png"
                      value={formData.logoUrl || ""}
                      onChange={handleInputChange}
                    />
                    <span className="form-hint">Provide an image URL for your brand logo to be displayed across the header, navigation, and receipts.</span>
                  </div>

                  <div className="wizard-actions">
                    <button type="button" className="btn-wizard-prev" onClick={handleBack}>
                      <FaArrowLeft /> Back
                    </button>
                    <button
                      type="button"
                      className="btn-wizard-next"
                      onClick={handleNext}
                      disabled={slugStatus.available === false}
                    >
                      Continue to Owner Contact <FaArrowRight />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Owner Contact & Agreement */}
              {currentStep === 3 && (
                <div className="step-pane">
                  <div className="step-pane-header">
                    <h2>Step 3: Business Owner Contact Details</h2>
                    <p>Enter official contact details for your seller credentials, consultation call, and notifications.</p>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label htmlFor="ownerFirstName">
                        First Name <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        id="ownerFirstName"
                        name="ownerFirstName"
                        className="form-input"
                        placeholder="e.g. Rajesh"
                        value={formData.ownerFirstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="ownerLastName">
                        Last Name <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        id="ownerLastName"
                        name="ownerLastName"
                        className="form-input"
                        placeholder="e.g. Sharma"
                        value={formData.ownerLastName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label htmlFor="contactEmail">
                        Official Contact Email <span className="required">*</span>
                      </label>
                      <input
                        type="email"
                        id="contactEmail"
                        name="contactEmail"
                        className="form-input"
                        placeholder="rajesh@freshmart.in"
                        value={formData.contactEmail}
                        onChange={handleInputChange}
                        required
                      />
                      <span className="form-hint">Your seller login credentials and invoice notices will be sent here.</span>
                    </div>

                    <div className="form-group">
                      <label htmlFor="contactPhone">
                        Direct Phone / WhatsApp Number <span className="required">*</span>
                      </label>
                      <input
                        type="tel"
                        id="contactPhone"
                        name="contactPhone"
                        className="form-input"
                        placeholder="+91 98765 43210"
                        value={formData.contactPhone}
                        onChange={handleInputChange}
                        required
                      />
                      <span className="form-hint">Used for consultation call scheduling and critical alerts.</span>
                    </div>
                  </div>

                  <div className="terms-checkbox-group">
                    <input
                      type="checkbox"
                      id="acceptTerms"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      required
                    />
                    <label htmlFor="acceptTerms">
                      I declare that all business information provided is authentic. I agree to the
                      DukaanOnline Multi-Tenant Commerce Merchant Agreement, Acceptable Use Policy, and
                      Razorpay payment processing standards.
                    </label>
                  </div>

                  <div className="wizard-actions">
                    <button type="button" className="btn-wizard-prev" onClick={handleBack} disabled={isSubmitting}>
                      <FaArrowLeft /> Back
                    </button>
                    <button
                      type="submit"
                      className="btn-wizard-next"
                      disabled={isSubmitting || !acceptedTerms}
                    >
                      {isSubmitting ? (
                        <>
                          <FaSpinner className="fa-spin" /> Submitting Application...
                        </>
                      ) : (
                        <>
                          <FaCheckCircle /> Submit Application & Schedule Demo
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default StoreApplicationPage;
