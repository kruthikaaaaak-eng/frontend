export type AppointmentStatus = "Pending" | "Confirmed" | "Cancelled" | "Completed";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface Appointment {
  id: string;
  date: string;
  timeSlot: string;
  title: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AvailableSlot {
  timeSlot: string;
  available: boolean;
}

export interface ActivityEvent {
  id: string;
  label: string;
  date: string;
  timestamp: string;
  status: AppointmentStatus;
}

export interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string>;
}
