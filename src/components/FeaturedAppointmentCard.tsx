import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarClock, Pencil, X } from "lucide-react";
import type { Appointment } from "../types";
import { StatusBadge } from "./StatusBadge";

interface FeaturedAppointmentCardProps {
  appointment: Appointment;
  onCancel: (appointment: Appointment) => void;
}

export function FeaturedAppointmentCard({ appointment, onCancel }: FeaturedAppointmentCardProps) {
  const start = new Date(`${appointment.date}T${appointment.timeSlot}`);
  const dateLabel = start.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const countdown = start.getTime() - Date.now();
  const countdownLabel = countdown <= 0
    ? "Starting soon"
    : `${Math.floor(countdown / 86400000)}d ${Math.floor((countdown % 86400000) / 3600000)}h until your appointment`;

  return (
    <article className="featured-card">
      <div className="featured-meta">
        <StatusBadge status={appointment.status} />
        <span><CalendarClock size={14} /> {countdownLabel}</span>
      </div>
      <p className="featured-date">{dateLabel}</p>
      <div className="featured-time">{appointment.timeSlot}<span> local time</span></div>
      <h2>{appointment.title || "Appointment"}</h2>
      <p className="featured-notes">{appointment.notes || "Make a little room in your day."}</p>
      <div className="featured-footer">
        <Link to={`/appointments/${appointment.id}`} className="feature-edit"><Pencil size={14} /> Edit details</Link>
        {appointment.status !== "Cancelled" && appointment.status !== "Completed" && (
          <button type="button" className="feature-cancel" onClick={() => onCancel(appointment)}>
            Cancel <X size={14} />
          </button>
        )}
        <Link to={`/appointments/${appointment.id}`} className="feature-open" aria-label="View appointment"><ArrowUpRight size={17} /></Link>
      </div>
    </article>
  );
}
