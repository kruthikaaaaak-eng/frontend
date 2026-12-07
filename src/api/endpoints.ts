import axios from "axios";
import { api } from "./client";
import type {
  Appointment,
  AuthResponse,
  AuthUser,
  AvailableSlot,
} from "../types";

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AppointmentInput {
  date: string;
  timeSlot: string;
  title: string;
  notes: string;
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The API returned an invalid response.");
  }
  return value as Record<string, unknown>;
}

function isAppointmentStatus(value: unknown): value is Appointment["status"] {
  return value === "Pending" || value === "Confirmed" || value === "Cancelled" || value === "Completed";
}

function normalizeAppointment(value: unknown): Appointment {
  const body = record(value);
  const id = body.id ?? body._id;
  const timeSlot = body.timeSlot ?? body.slot;
  if (typeof id !== "string" || typeof body.date !== "string" || typeof timeSlot !== "string"
    || !isAppointmentStatus(body.status) || typeof body.createdAt !== "string" || typeof body.updatedAt !== "string") {
    throw new Error("The API returned an invalid appointment.");
  }
  return {
    id,
    date: body.date,
    timeSlot,
    title: typeof body.title === "string" ? body.title : "",
    notes: typeof body.notes === "string" ? body.notes : "",
    status: body.status,
    createdAt: body.createdAt,
    updatedAt: body.updatedAt,
  };
}

function normalizeAvailableSlots(value: unknown): AvailableSlot[] {
  const body = record(value);
  if (!Array.isArray(body.slots)) throw new Error("The API returned an invalid slot list.");
  return body.slots.map((item) => {
    const slot = record(item);
    const timeSlot = slot.timeSlot ?? slot.time;
    if (typeof timeSlot !== "string" || typeof slot.available !== "boolean") {
      throw new Error("The API returned an invalid available slot.");
    }
    return { timeSlot, available: slot.available };
  });
}

export const signup = async (input: SignupInput): Promise<AuthResponse> =>
  (await api.post<AuthResponse>("/api/auth/signup", input)).data;

export const login = async (input: LoginInput): Promise<AuthResponse> =>
  (await api.post<AuthResponse>("/api/auth/login", input)).data;

export const getProfile = async (): Promise<AuthUser> =>
  (await api.get<AuthUser>("/api/auth/profile")).data;

export const getAppointments = async (): Promise<Appointment[]> => {
  const response = await api.get<unknown>("/api/appointments");
  if (!Array.isArray(response.data)) throw new Error("The API returned an invalid appointment list.");
  return response.data.map(normalizeAppointment);
};

export const getAppointment = async (id: string): Promise<Appointment> =>
  normalizeAppointment((await api.get<unknown>(`/api/appointments/${id}`)).data);

export const createAppointment = async (input: AppointmentInput): Promise<Appointment> =>
  normalizeAppointment((await api.post<unknown>("/api/appointments", { ...input, slot: input.timeSlot })).data);

export const updateAppointment = async (id: string, input: AppointmentInput): Promise<Appointment> => {
  const body = { ...input, slot: input.timeSlot };
  try {
    return normalizeAppointment((await api.put<unknown>(`/api/appointments/${id}`, body)).data);
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return normalizeAppointment((await api.patch<unknown>(`/api/appointments/${id}`, body)).data);
    }
    throw error;
  }
};

export const cancelAppointment = async (id: string): Promise<Appointment> =>
  (await api.patch<Appointment>(`/api/appointments/${id}/cancel`)).data;

export const getAvailableSlots = async (date: string): Promise<AvailableSlot[]> =>
  normalizeAvailableSlots((await api.get<unknown>("/api/appointments/available-slots", {
    params: { date },
  })).data);
