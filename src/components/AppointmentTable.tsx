import { Link } from "react-router-dom";
import type { Appointment } from "../types";
import { StatusBadge } from "./StatusBadge";

export function AppointmentTable({ appointments }: { appointments: Appointment[] }) {
  return (
    <div className="table-scroll">
      <table className="appointment-table">
        <thead><tr><th>DATE</th><th>TIME</th><th>TITLE</th><th>STATUS</th></tr></thead>
        <tbody>
          {appointments.map((appointment) => (
            <tr key={appointment.id}>
              <td><Link to={`/appointments/${appointment.id}`}>{new Date(`${appointment.date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</Link></td>
              <td className="mono">{appointment.timeSlot}</td>
              <td><Link to={`/appointments/${appointment.id}`}>{appointment.title || "Appointment"}</Link></td>
              <td><StatusBadge status={appointment.status} /></td>
            </tr>
          ))}
          {appointments.length === 0 && <tr><td colSpan={4} className="empty-row">No appointments to show yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
