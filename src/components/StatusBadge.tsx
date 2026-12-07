import { AlertTriangle } from "lucide-react";
import type { AppointmentStatus } from "../types";

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span className={`status-badge status-${status.toLowerCase()}`}>
      {status === "Cancelled" && <AlertTriangle size={11} aria-hidden="true" />}
      {status}
    </span>
  );
}
