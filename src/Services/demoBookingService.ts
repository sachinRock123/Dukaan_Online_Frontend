import { apiClient } from "./apiClient";

export interface AvailableSlot {
  slotDate: string;
  timeSlot: string;
  isAvailable: boolean;
  timeZone: string;
}

export interface CreateDemoBookingPayload {
  referenceNumber: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  businessName: string;
  industryCategory: string;
  scheduledAt: string;
  timeZone?: string;
  meetingNotes?: string;
}

export interface DemoBookingDto {
  demoBookingId: number;
  referenceNumber: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  businessName: string;
  industryCategory: string;
  scheduledAt: string;
  timeZone: string;
  status: string;
  meetingLink?: string | null;
  adminNotes?: string | null;
  recommendedTemplate?: string | null;
}

/**
 * Fetch available consultation call slots for scheduling a demo.
 */
export async function getAvailableSlots(date?: string): Promise<AvailableSlot[]> {
  const params: Record<string, string> = {};
  if (date) params.date = date;
  const res = await apiClient.get<AvailableSlot[]>("/api/demo-bookings/available-slots", { params });
  return res.data;
}

/**
 * Schedule a new consultation / demo call linked to an application reference.
 */
export async function scheduleDemo(payload: CreateDemoBookingPayload): Promise<DemoBookingDto> {
  const res = await apiClient.post<DemoBookingDto>("/api/demo-bookings", payload);
  return res.data;
}

/**
 * Fetch demo booking details by application reference number.
 */
export async function getDemoBookingByReference(referenceNumber: string): Promise<DemoBookingDto | null> {
  try {
    const res = await apiClient.get<DemoBookingDto>(`/api/demo-bookings/by-reference/${encodeURIComponent(referenceNumber)}`);
    return res.data;
  } catch (err: any) {
    if (err.response?.status === 404) {
      return null;
    }
    throw err;
  }
}

/**
 * Retrieve all demo bookings for Super Admin.
 */
export async function getAllDemoBookings(status?: string): Promise<DemoBookingDto[]> {
  const params: Record<string, string> = {};
  if (status && status !== "ALL") params.status = status;
  const res = await apiClient.get<DemoBookingDto[]>("/api/demo-bookings", { params });
  return res.data;
}

/**
 * Update demo booking status, outcome notes, or recommended template (Super Admin).
 */
export async function updateDemoBooking(
  id: number,
  payload: {
    status: number; // 1: Scheduled, 2: Completed, 3: Rescheduled, 4: Cancelled, 5: NoShow
    notes?: string;
    recommendedTemplate?: string;
    meetingLink?: string;
  }
): Promise<DemoBookingDto> {
  const res = await apiClient.patch<DemoBookingDto>(`/api/demo-bookings/${id}`, payload);
  return res.data;
}
