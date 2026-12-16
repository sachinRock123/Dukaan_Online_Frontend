import React, { useEffect, useState } from "react";
import "./../../Pages/Cart/Cart.css";
import "./AddressSelection.css";
import { useToast } from "../../Utils/Helper/ToastNotifications";
import {
  getCustomerAddresses,
  createCustomerAddress,
  resolveIndianPincode,
  CustomerAddressDto,
} from "../../Services/addressService";
import {
  FaMapMarkerAlt,
  FaCheck,
  FaSpinner,
  FaHome,
  FaBriefcase,
  FaShieldAlt,
} from "react-icons/fa";

interface Props {
  addresses?: string[];
  selectedAddress: string | null;
  onSelect: (addr: string | null) => void;
  onSaveAddress: (addr: string) => void;
  onNext: () => void;
  onBack: () => void;
}

const AddressSelection: React.FC<Props> = ({
  addresses: fallbackAddresses,
  selectedAddress,
  onSelect,
  onSaveAddress,
  onNext,
  onBack,
}) => {
  const { showToast } = useToast();

  const [savedAddresses, setSavedAddresses] = useState<CustomerAddressDto[]>([]);
  const [loadingSaved, setLoadingSaved] = useState<boolean>(true);
  const [isAddingNew, setIsAddingNew] = useState<boolean>(false);
  const [savingAddress, setSavingAddress] = useState<boolean>(false);
  const [pincodeLoading, setPincodeLoading] = useState<boolean>(false);
  const [pincodeDetected, setPincodeDetected] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    pincode: "",
    locality: "",
    addressLine1: "",
    city: "",
    state: "",
    landmark: "",
    alternatePhone: "",
    locationTypeTag: "HOME",
    isDefault: false,
  });

  // Hydrate saved addresses from backend on mount
  useEffect(() => {
    let isMounted = true;
    const fetchAddresses = async () => {
      try {
        setLoadingSaved(true);
        const list = await getCustomerAddresses();
        if (isMounted) {
          setSavedAddresses(list);
          if (list.length > 0 && !selectedAddress) {
            const defaultAddr = list.find((a) => a.isDefault) || list[0];
            const formatted = formatAddressString(defaultAddr);
            onSelect(formatted);
          } else if (list.length === 0) {
            setIsAddingNew(true);
          }
        }
      } catch (err) {
        console.warn("Could not load customer address book:", err);
        if (isMounted && (!fallbackAddresses || fallbackAddresses.length === 0)) {
          setIsAddingNew(true);
        }
      } finally {
        if (isMounted) setLoadingSaved(false);
      }
    };

    fetchAddresses();
    return () => {
      isMounted = false;
    };
  }, []);

  const formatAddressString = (addr: CustomerAddressDto | typeof formData): string => {
    return `${addr.fullName}, ${addr.phone}, ${addr.addressLine1}, ${addr.locality}, ${addr.city}, ${addr.state} - ${addr.pincode}${
      addr.landmark ? `, Landmark: ${addr.landmark}` : ""
    }${addr.alternatePhone ? `, Alt: ${addr.alternatePhone}` : ""}, [${addr.locationTypeTag}]`;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Trigger Indian PIN code auto-fill when 6 digits are entered
    if (name === "pincode") {
      const cleanDigits = value.replace(/\D/g, "");
      if (cleanDigits.length === 6) {
        handlePincodeLookup(cleanDigits);
      } else {
        setPincodeDetected(null);
      }
    }
  };

  const handlePincodeLookup = async (pincode: string) => {
    try {
      setPincodeLoading(true);
      const res = await resolveIndianPincode(pincode);
      if (res) {
        setFormData((prev) => ({
          ...prev,
          city: res.city,
          state: res.state,
          locality: prev.locality || (res.localities?.[0] ?? ""),
        }));
        setPincodeDetected(`${res.city}, ${res.state}`);
      }
    } catch {
      // Ignore lookup failure
    } finally {
      setPincodeLoading(false);
    }
  };

  const handleSave = async () => {
    const { fullName, phone, pincode, locality, addressLine1, city, state } = formData;

    if (!fullName.trim()) {
      showToast("error", "Recipient Full Name is required.");
      return;
    }
    if (!phone || phone.replace(/\D/g, "").length !== 10) {
      showToast("error", "Valid 10-digit Indian Mobile Number is required.");
      return;
    }
    if (!pincode || pincode.replace(/\D/g, "").length !== 6) {
      showToast("error", "Valid 6-digit Indian Postal PIN Code is required.");
      return;
    }
    if (!addressLine1.trim() || !locality.trim() || !city.trim() || !state.trim()) {
      showToast("error", "Please provide complete street address, locality, city, and state.");
      return;
    }

    try {
      setSavingAddress(true);
      const newAddress = await createCustomerAddress({
        fullName: fullName.trim(),
        phone: phone.trim(),
        pincode: pincode.trim(),
        locality: locality.trim(),
        addressLine1: addressLine1.trim(),
        city: city.trim(),
        state: state.trim(),
        landmark: formData.landmark.trim() || null,
        alternatePhone: formData.alternatePhone.trim() || null,
        locationTypeTag: formData.locationTypeTag,
        isDefault: formData.isDefault,
      });

      const formatted = formatAddressString(newAddress);
      setSavedAddresses((prev) => [newAddress, ...prev]);
      onSaveAddress(formatted);
      onSelect(formatted);

      showToast("success", "Delivery address saved to your address book!");
      setIsAddingNew(false);
      onNext();
    } catch (err: any) {
      // Fallback save in case of backend network failure
      const formatted = formatAddressString(formData);
      onSaveAddress(formatted);
      onSelect(formatted);
      setIsAddingNew(false);
      onNext();
    } finally {
      setSavingAddress(false);
    }
  };

  return (
    <div className="address-screen">
      <div className="address-screen__heading">
        <div>
          <h2>Delivery Address</h2>
          <p>Select a saved delivery location or enter a new address with PIN-code auto-detection.</p>
        </div>
        <span className="address-screen__secure">
          <FaShieldAlt style={{ marginRight: "4px" }} /> Secure Delivery
        </span>
      </div>

      {/* ── Saved Address Cards ── */}
      <div className="address-list">
        {loadingSaved ? (
          <div style={{ padding: "1.5rem", textAlign: "center", color: "#6b7280" }}>
            <FaSpinner className="spin" style={{ marginRight: "8px" }} /> Loading your saved addresses...
          </div>
        ) : (
          savedAddresses.map((addr) => {
            const formatted = formatAddressString(addr);
            const isSelected = selectedAddress === formatted;

            return (
              <div
                key={addr.customerAddressId}
                className={`address-option ${isSelected ? "is-selected" : ""}`}
                onClick={() => {
                  onSelect(formatted);
                  setIsAddingNew(false);
                }}
                style={{
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.85rem",
                  padding: "1rem",
                  borderRadius: "10px",
                  border: isSelected ? "2px solid #0284c7" : "1px solid #e2e8f0",
                  backgroundColor: isSelected ? "#f0f9ff" : "#ffffff",
                  marginBottom: "0.75rem",
                  transition: "all 0.2s ease",
                }}
              >
                <input
                  type="radio"
                  name="address"
                  checked={isSelected}
                  onChange={() => {
                    onSelect(formatted);
                    setIsAddingNew(false);
                  }}
                  style={{ marginTop: "4px", accentColor: "#0284c7" }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                    <strong style={{ fontSize: "0.95rem", color: "#0f172a" }}>{addr.fullName}</strong>
                    <span
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        padding: "2px 6px",
                        borderRadius: "4px",
                        backgroundColor: addr.locationTypeTag === "WORK" ? "#e0e7ff" : "#dcfce7",
                        color: addr.locationTypeTag === "WORK" ? "#3730a3" : "#166534",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "3px",
                      }}
                    >
                      {addr.locationTypeTag === "WORK" ? <FaBriefcase size={9} /> : <FaHome size={9} />}
                      {addr.locationTypeTag}
                    </span>
                    {addr.isDefault && (
                      <span
                        style={{
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          padding: "2px 6px",
                          borderRadius: "4px",
                          backgroundColor: "#fef3c7",
                          color: "#92400e",
                        }}
                      >
                        DEFAULT
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#475569", lineHeight: "1.4" }}>
                    {addr.addressLine1}, {addr.locality}, {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "0.2rem" }}>
                    Phone: <strong>{addr.phone}</strong>
                    {addr.landmark ? ` • Landmark: ${addr.landmark}` : ""}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Fallback mock addresses if no backend addresses exist */}
        {!loadingSaved && savedAddresses.length === 0 && fallbackAddresses && fallbackAddresses.length > 0 && (
          fallbackAddresses.map((addr, idx) => (
            <div
              key={idx}
              className={`address-option ${selectedAddress === addr ? "is-selected" : ""}`}
              onClick={() => {
                onSelect(addr);
                setIsAddingNew(false);
              }}
            >
              <input
                type="radio"
                name="address"
                value={addr}
                checked={selectedAddress === addr}
                onChange={() => {
                  onSelect(addr);
                  setIsAddingNew(false);
                }}
              />
              <label>{addr}</label>
            </div>
          ))
        )}

        {/* Toggle Add New Address Button */}
        <div className="address-option address-option--new">
          <button
            type="button"
            className="addNewAddress"
            onClick={() => {
              if (isAddingNew) {
                setIsAddingNew(false);
              } else {
                onSelect(null);
                setIsAddingNew(true);
              }
            }}
          >
            {isAddingNew ? "× Cancel New Address" : "+ Add New Delivery Address"}
          </button>
        </div>

        {/* ── New Address Form with Indian PIN Code Auto-Fill ── */}
        {isAddingNew && (
          <div className="address-form">
            <div className="address-form__header">
              <div className="address-form__icon">
                <FaMapMarkerAlt />
              </div>
              <div>
                <h3>Add a New Delivery Address</h3>
                <p>Enter your Indian postal PIN code for automatic district and state detection.</p>
              </div>
            </div>

            <div className="form-fields">
              {/* Full Name + Mobile */}
              <div className="form-row">
                <div className="input-group">
                  <label>Recipient Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    placeholder="e.g. Rahul Sharma"
                    value={formData.fullName}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>10-Digit Mobile Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="e.g. 9876543210"
                    value={formData.phone}
                    onChange={handleChange}
                    maxLength={10}
                    required
                  />
                </div>
              </div>

              {/* PIN Code + City + State */}
              <div className="form-row">
                <div className="input-group" style={{ position: "relative" }}>
                  <label style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>6-Digit PIN Code *</span>
                    {pincodeLoading && <span style={{ color: "#0284c7" }}><FaSpinner className="spin" /> Checking...</span>}
                    {pincodeDetected && <span style={{ color: "#16a34a", fontWeight: 700 }}><FaCheck size={10} /> Auto-Filled</span>}
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    placeholder="e.g. 560001 or 400001"
                    value={formData.pincode}
                    onChange={handleChange}
                    maxLength={6}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>City / District *</label>
                  <input
                    type="text"
                    name="city"
                    placeholder="e.g. Bengaluru"
                    value={formData.city}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>State *</label>
                  <input
                    type="text"
                    name="state"
                    placeholder="e.g. Karnataka"
                    value={formData.state}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Address Line 1 */}
              <div className="input-group textarea-group">
                <label>Flat, House No., Building, Apartment *</label>
                <textarea
                  name="addressLine1"
                  placeholder="e.g. Flat 402, Sunshine Heights, 12th Main Road"
                  rows={2}
                  value={formData.addressLine1}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Locality */}
              <div className="input-group">
                <label>Area, Colony, Street, Sector *</label>
                <input
                  type="text"
                  placeholder="e.g. Indiranagar 100ft Road"
                  name="locality"
                  value={formData.locality}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Landmark + Alternate Phone */}
              <div className="form-row">
                <div className="input-group">
                  <label>Landmark (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Near Metro Station"
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleChange}
                  />
                </div>
                <div className="input-group">
                  <label>Alternate Mobile (Optional)</label>
                  <input
                    type="tel"
                    placeholder="e.g. 9123456789"
                    name="alternatePhone"
                    value={formData.alternatePhone}
                    onChange={handleChange}
                    maxLength={10}
                  />
                </div>
              </div>

              {/* Address Type Tag */}
              <fieldset className="address-type">
                <legend>Save Address As</legend>
                <label className={formData.locationTypeTag === "HOME" ? "is-active" : ""}>
                  <input
                    type="radio"
                    name="locationTypeTag"
                    value="HOME"
                    checked={formData.locationTypeTag === "HOME"}
                    onChange={handleChange}
                  />
                  <span>
                    <strong>Home</strong>
                    <small>All-day delivery (7 AM - 9 PM)</small>
                  </span>
                </label>
                <label className={formData.locationTypeTag === "WORK" ? "is-active" : ""}>
                  <input
                    type="radio"
                    name="locationTypeTag"
                    value="WORK"
                    checked={formData.locationTypeTag === "WORK"}
                    onChange={handleChange}
                  />
                  <span>
                    <strong>Work / Office</strong>
                    <small>Delivery between 10 AM - 6 PM</small>
                  </span>
                </label>
              </fieldset>

              <div style={{ marginTop: "0.5rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: "#374151", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    name="isDefault"
                    checked={formData.isDefault}
                    onChange={handleChange}
                    style={{ accentColor: "#0284c7" }}
                  />
                  Make this my default shipping address
                </label>
              </div>
            </div>

            <div className="address-actions" style={{ marginTop: "1.25rem" }}>
              <button
                className="address-action address-action--secondary"
                type="button"
                onClick={() => setIsAddingNew(false)}
              >
                Cancel
              </button>
              <button
                className="address-action address-action--primary"
                type="button"
                disabled={savingAddress}
                onClick={handleSave}
              >
                {savingAddress ? (
                  <>
                    <FaSpinner className="spin" /> Saving...
                  </>
                ) : (
                  "Save & Deliver to This Address"
                )}
              </button>
            </div>
          </div>
        )}

        {/* Deliver Here Action Bar */}
        {!isAddingNew && (
          <div className="address-actions address-actions--selection" style={{ marginTop: "1.25rem" }}>
            <button className="address-action address-action--secondary" onClick={onBack}>
              Back to Bag
            </button>
            <button
              className="address-action address-action--primary"
              disabled={!selectedAddress}
              onClick={onNext}
            >
              Deliver to Selected Address
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddressSelection;
