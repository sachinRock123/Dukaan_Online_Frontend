import { apiClient } from "./apiClient";
import { resolveActiveTenantSlug } from "../Utils/tenantHelper";

export interface CustomerAddressDto {
  customerAddressId: number;
  customerId: number;
  fullName: string;
  phone: string;
  pincode: string;
  locality: string;
  addressLine1: string;
  city: string;
  state: string;
  landmark?: string | null;
  alternatePhone?: string | null;
  locationTypeTag: string; // "HOME" | "WORK"
  isDefault: boolean;
}

export interface GenericResponse<T> {
  success: boolean;
  message?: string;
  content?: T;
  error?: string;
}

export interface PincodeLookupResult {
  pincode: string;
  city: string;
  state: string;
  district?: string;
  localities?: string[];
  isFallback?: boolean;
}

// Comprehensive Indian State Prefix Mapping for Instant Fallback
const INDIAN_PIN_PREFIX_MAP: Record<string, { state: string; city: string }> = {
  "11": { state: "Delhi", city: "New Delhi" },
  "12": { state: "Haryana", city: "Faridabad" },
  "13": { state: "Haryana", city: "Gurugram" },
  "14": { state: "Punjab", city: "Ludhiana" },
  "15": { state: "Punjab", city: "Amritsar" },
  "16": { state: "Chandigarh", city: "Chandigarh" },
  "17": { state: "Himachal Pradesh", city: "Shimla" },
  "18": { state: "Jammu and Kashmir", city: "Jammu" },
  "19": { state: "Jammu and Kashmir", city: "Srinagar" },
  "20": { state: "Uttar Pradesh", city: "Noida / Ghaziabad" },
  "21": { state: "Uttar Pradesh", city: "Prayagraj" },
  "22": { state: "Uttar Pradesh", city: "Lucknow" },
  "23": { state: "Uttar Pradesh", city: "Varanasi" },
  "24": { state: "Uttarakhand", city: "Dehradun" },
  "25": { state: "Uttar Pradesh", city: "Meerut" },
  "26": { state: "Uttarakhand", city: "Haridwar" },
  "27": { state: "Uttar Pradesh", city: "Gorakhpur" },
  "28": { state: "Uttar Pradesh", city: "Agra" },
  "30": { state: "Rajasthan", city: "Jaipur" },
  "31": { state: "Rajasthan", city: "Udaipur" },
  "32": { state: "Rajasthan", city: "Kota" },
  "33": { state: "Rajasthan", city: "Bikaner" },
  "34": { state: "Rajasthan", city: "Jodhpur" },
  "36": { state: "Gujarat", city: "Rajkot" },
  "37": { state: "Gujarat", city: "Jamnagar" },
  "38": { state: "Gujarat", city: "Ahmedabad" },
  "39": { state: "Gujarat", city: "Surat" },
  "40": { state: "Maharashtra", city: "Mumbai" },
  "41": { state: "Maharashtra", city: "Pune" },
  "42": { state: "Maharashtra", city: "Nashik" },
  "43": { state: "Maharashtra", city: "Aurangabad" },
  "44": { state: "Maharashtra", city: "Nagpur" },
  "45": { state: "Madhya Pradesh", city: "Indore" },
  "46": { state: "Madhya Pradesh", city: "Bhopal" },
  "47": { state: "Madhya Pradesh", city: "Gwalior" },
  "48": { state: "Madhya Pradesh", city: "Jabalpur" },
  "49": { state: "Chhattisgarh", city: "Raipur" },
  "50": { state: "Telangana", city: "Hyderabad" },
  "51": { state: "Andhra Pradesh", city: "Tirupati" },
  "52": { state: "Andhra Pradesh", city: "Vijayawada" },
  "53": { state: "Andhra Pradesh", city: "Visakhapatnam" },
  "56": { state: "Karnataka", city: "Bengaluru" },
  "57": { state: "Karnataka", city: "Mangaluru" },
  "58": { state: "Karnataka", city: "Hubballi" },
  "59": { state: "Karnataka", city: "Belagavi" },
  "60": { state: "Tamil Nadu", city: "Chennai" },
  "61": { state: "Tamil Nadu", city: "Thanjavur" },
  "62": { state: "Tamil Nadu", city: "Madurai" },
  "63": { state: "Tamil Nadu", city: "Salem" },
  "64": { state: "Tamil Nadu", city: "Coimbatore" },
  "67": { state: "Kerala", city: "Kozhikode" },
  "68": { state: "Kerala", city: "Kochi" },
  "69": { state: "Kerala", city: "Thiruvananthapuram" },
  "70": { state: "West Bengal", city: "Kolkata" },
  "71": { state: "West Bengal", city: "Howrah" },
  "72": { state: "West Bengal", city: "Medinipur" },
  "73": { state: "West Bengal", city: "Siliguri" },
  "74": { state: "West Bengal", city: "North 24 Parganas" },
  "75": { state: "Odisha", city: "Bhubaneswar" },
  "76": { state: "Odisha", city: "Cuttack" },
  "77": { state: "Odisha", city: "Rourkela" },
  "78": { state: "Assam", city: "Guwahati" },
  "79": { state: "North Eastern States", city: "Shillong" },
  "80": { state: "Bihar", city: "Patna" },
  "81": { state: "Bihar", city: "Bhagalpur" },
  "82": { state: "Bihar", city: "Gaya" },
  "83": { state: "Jharkhand", city: "Ranchi" },
  "84": { state: "Bihar", city: "Muzaffarpur" },
  "85": { state: "Bihar", city: "Purnia" },
};

/**
 * Resolves Indian PIN code with live postal service query and instant regional prefix fallback.
 */
export async function resolveIndianPincode(pincode: string): Promise<PincodeLookupResult | null> {
  const cleanPin = pincode.replace(/\D/g, "");
  if (cleanPin.length !== 6) return null;

  // Try live postal directory query
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const response = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data[0]?.Status === "Success" && data[0]?.PostOffice?.length) {
        const primaryOffice = data[0].PostOffice[0];
        const localities = data[0].PostOffice.map((po: any) => po.Name).filter(Boolean);
        return {
          pincode: cleanPin,
          city: primaryOffice.District || primaryOffice.Division || primaryOffice.Name,
          state: primaryOffice.State,
          district: primaryOffice.District,
          localities,
          isFallback: false,
        };
      }
    }
  } catch (err) {
    // Live query timed out or offline, proceed to deterministic prefix fallback
  }

  // Fallback to deterministic prefix map
  const prefix2 = cleanPin.slice(0, 2);
  const match = INDIAN_PIN_PREFIX_MAP[prefix2];
  if (match) {
    return {
      pincode: cleanPin,
      city: match.city,
      state: match.state,
      isFallback: true,
    };
  }

  return null;
}

/**
 * Retrieve saved delivery addresses for current authenticated customer.
 */
export async function getCustomerAddresses(): Promise<CustomerAddressDto[]> {
  const slug = resolveActiveTenantSlug();
  const res = await apiClient.get<GenericResponse<CustomerAddressDto[]>>("/api/CustomerAddresses", {
    headers: {
      "X-Tenant-Slug": slug,
    },
    params: {
      tenant: slug,
    },
  });
  return res.data?.content || [];
}

/**
 * Create and save a new customer delivery address in the address book.
 */
export async function createCustomerAddress(
  address: Omit<CustomerAddressDto, "customerAddressId" | "customerId">
): Promise<CustomerAddressDto> {
  const slug = resolveActiveTenantSlug();
  const res = await apiClient.post<GenericResponse<CustomerAddressDto>>(
    "/api/CustomerAddresses",
    address,
    {
      headers: {
        "X-Tenant-Slug": slug,
      },
      params: {
        tenant: slug,
      },
    }
  );

  if (!res.data.success || !res.data.content) {
    throw new Error(res.data.message || "Failed to save address.");
  }

  return res.data.content;
}

/**
 * Set an address as the default shipping address.
 */
export async function setDefaultCustomerAddress(addressId: number): Promise<void> {
  const slug = resolveActiveTenantSlug();
  await apiClient.put(`/api/CustomerAddresses/${addressId}/default`, null, {
    headers: {
      "X-Tenant-Slug": slug,
    },
    params: {
      tenant: slug,
    },
  });
}

/**
 * Delete a saved address.
 */
export async function deleteCustomerAddress(addressId: number): Promise<void> {
  const slug = resolveActiveTenantSlug();
  await apiClient.delete(`/api/CustomerAddresses/${addressId}`, {
    headers: {
      "X-Tenant-Slug": slug,
    },
    params: {
      tenant: slug,
    },
  });
}
