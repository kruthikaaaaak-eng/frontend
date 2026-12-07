import { CalendarCheck2, CircleAlert, PencilLine } from "lucide-react";
import type { ActivityEvent } from "../types";

const icons = {
  booked: CalendarCheck2,
  updated: PencilLine,
  cancelled: CircleAlert,
};

export function ActivityTimeline({ events }: { events: ActivityEvent[] }) {
  if (events.length === 0) return <p className="activity-empty">No recent activity.</p>;
  return (
    <ol className="activity-list">
      {events.map((event) => {
        const type = event.label.toLowerCase().includes("cancel") ? "cancelled" : event.label.toLowerCase().includes("updated") ? "updated" : "booked";
        const Icon = icons[type];
        return (
          <li key={event.id}>
            <span className={`activity-icon activity-${type}`}><Icon size={13} /></span>
            <div><p>{event.label}</p><span className="activity-date">{new Date(event.timestamp).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span></div>
          </li>
        );
      })}
    </ol>
  );
}
