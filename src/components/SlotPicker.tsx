import { useEffect, useState } from "react";
import { Clock3, RefreshCw } from "lucide-react";
import { apiErrorMessage } from "../api/client";
import { getAvailableSlots } from "../api/endpoints";
import type { AvailableSlot } from "../types";

interface SlotPickerProps {
  date: string;
  value: string;
  onChange: (slot: string) => void;
  refreshKey?: number;
  disabled?: boolean;
}

export function SlotPicker({ date, value, onChange, refreshKey = 0, disabled = false }: SlotPickerProps) {
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getAvailableSlots(date)
      .then((available) => {
        if (active) setSlots(available);
      })
      .catch((requestError: unknown) => {
        if (active) setError(apiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [date, refreshKey, reloadKey]);

  if (loading) {
    return <div className="slot-grid" aria-label="Loading available times">
      {Array.from({ length: 9 }, (_, index) => <span className="slot-skeleton" key={index} />)}
    </div>;
  }
  if (error) return <div className="inline-error" role="alert"><span>{error}</span><button type="button" onClick={() => setReloadKey((key) => key + 1)}>Retry</button></div>;
  if (!slots.length) return <div className="no-slots"><Clock3 size={15} /> No slots available for this date.</div>;

  return (
    <div className="slot-picker-wrap">
      {!disabled && slots.every((slot) => !slot.available) && (
        <div className="slots-unavailable" role="status">
          <Clock3 size={14} /> No times are available for this date. Choose another day.
        </div>
      )}
      <div className="slot-grid">
        {slots.map((slot) => (
          <button
            key={slot.timeSlot}
            type="button"
            disabled={disabled || !slot.available}
            title={disabled ? "This appointment can no longer be changed." : undefined}
            className={`slot-button ${value === slot.timeSlot ? "slot-selected" : ""}`}
            onClick={() => onChange(slot.timeSlot)}
          >
            {slot.timeSlot}
          </button>
        ))}
      </div>
      <button type="button" className="refresh-slots" disabled={disabled} title={disabled ? "This appointment can no longer be changed." : undefined} onClick={() => onChange("")}><RefreshCw size={12} /> Clear selection</button>
    </div>
  );
}
