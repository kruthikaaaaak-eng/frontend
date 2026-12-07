import { Link } from "react-router-dom";
import { MoreHorizontal } from "lucide-react";
import type { Appointment } from "../types";
import { StatusBadge } from "./StatusBadge";

export function AppointmentCard({ appointment }: { appointment: Appointment }) {
  const date = new Date(`${appointment.date}T00:00:00`);
  return (
    <article className={`appointment-card ${appointment.status === "Completed" || appointment.status === "Cancelled" ? "card-dimmed" : ""}`}>
      <div className="card-topline">
        <StatusBadge status={appointment.status} />
        <details className="card-menu">
          <summary aria-label="More appointment actions"><MoreHorizontal size={17} className="card-more" /></summary>
          <div className="card-menu-popup">
            <Link to={`/appointments/${appointment.id}`}>View details</Link>
            <Link to={`/appointments/${appointment.id}`}>Edit appointment</Link>
          </div>
        </details>
      </div>
      <Link to={`/appointments/${appointment.id}`} className="appointment-card-body">
        <p className="card-date">{date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</p>
        <p className="card-time">{appointment.timeSlot}</p>
        <h3>{appointment.title || "Appointment"}</h3>
        <p className="card-notes">{appointment.notes || "No notes added"}</p>
      </Link>
    </article>
  );
}
