import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, ChevronLeft, LockKeyhole } from "lucide-react";
import { apiErrorMessage } from "../api/client";
import { cancelAppointment, getAppointment, updateAppointment } from "../api/endpoints";
import { ConfirmModal } from "../components/ConfirmModal";
import { SlotPicker } from "../components/SlotPicker";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
import type { Appointment } from "../types";

const isLocked = (status: Appointment["status"]) => status === "Cancelled" || status === "Completed";

export function AppointmentDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getAppointment(id).then((value) => {
      if (!active) return;
      setAppointment(value);
      setDate(value.date);
      setSlot(value.timeSlot);
      setTitle(value.title);
      setNotes(value.notes);
    }).catch((requestError: unknown) => {
      if (active) setError(apiErrorMessage(requestError));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [id]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!appointment) return;
    if (!slot) {
      setError("Choose an available time to continue.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const updated = await updateAppointment(id, { date, timeSlot: slot, title: title.trim() || "Appointment", notes: notes.trim() });
      setAppointment(updated);
      showToast("Appointment updated.");
    } catch (requestError: unknown) {
      setError(apiErrorMessage(requestError));
      setRefreshKey((key) => key + 1);
    } finally {
      setSaving(false);
    }
  };

  const cancel = async () => {
    setSaving(true);
    try {
      const updated = await cancelAppointment(id);
      setAppointment(updated);
      setConfirmCancel(false);
      showToast("Appointment cancelled.");
    } catch (requestError: unknown) {
      setError(apiErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="detail-loading"><span className="spinner" /> Loading appointment…</div>;
  if (!appointment) return <main className="not-found"><div className="api-banner" role="alert">{error || "Appointment not found."}</div><button className="button-secondary" onClick={() => navigate("/dashboard")}><ChevronLeft size={15} /> Back to appointments</button></main>;
  const locked = isLocked(appointment.status);

  return (
    <div className="dashboard-layout">
      <main className="main-column form-main">
        <button className="back-link" type="button" onClick={() => navigate("/dashboard")}><ChevronLeft size={15} /> All appointments</button>
        <div className="page-heading detail-heading"><div><span className="eyebrow">APPOINTMENT DETAILS</span><h1>{appointment.title || "Appointment"}<span className="heading-period">.</span></h1><p>{new Date(`${appointment.date}T00:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })} · {appointment.timeSlot}</p></div><StatusBadge status={appointment.status} /></div>
        <form className="booking-form panel" onSubmit={(event) => void save(event)}>
          {locked && <div className="locked-notice"><LockKeyhole size={15} /> Completed and cancelled appointments can’t be changed.</div>}
          <section className="form-section">
            <div className="form-section-heading"><span className="step-number">01</span><div><h2>Reschedule</h2><p>Choose a new date and available time.</p></div></div>
            <label className="field-label" htmlFor="booking-date">DATE</label>
            <div className="date-input-wrap"><input id="booking-date" type="date" min={new Date().toISOString().slice(0, 10)} value={date} disabled={locked} title={locked ? "This appointment can no longer be changed." : undefined} onChange={(event) => { setDate(event.target.value); setSlot(""); }} /></div>
            <div className="form-subsection"><label className="field-label">TIME</label><SlotPicker date={date} value={slot} onChange={setSlot} refreshKey={refreshKey} disabled={locked} /></div>
          </section>
          <section className="form-section optional-fields">
            <div className="form-section-heading"><span className="step-number">02</span><div><h2>Appointment details</h2><p>Keep the useful bits close.</p></div></div>
            <label className="field-label" htmlFor="title">TITLE</label><input id="title" value={title} disabled={locked} title={locked ? "This appointment can no longer be changed." : undefined} maxLength={100} onChange={(event) => setTitle(event.target.value)} />
            <label className="field-label" htmlFor="notes">NOTES</label><textarea id="notes" value={notes} disabled={locked} title={locked ? "This appointment can no longer be changed." : undefined} maxLength={1000} rows={3} onChange={(event) => setNotes(event.target.value)} />
          </section>
          {error && <div className="api-banner" role="alert">{error}</div>}
          <div className="booking-submit-row">
            <button type="button" className="button-danger-quiet" disabled={locked || saving} title={locked ? "This appointment can no longer be cancelled." : undefined} onClick={() => setConfirmCancel(true)}>Cancel appointment</button>
            <button className="button-primary" type="submit" disabled={locked || saving}>{saving ? <><span className="spinner" /> Saving…</> : <><Check size={15} /> Save changes</>}</button>
          </div>
        </form>
      </main>
      <aside className="right-sidebar booking-aside">
        <section className="sidebar-section detail-aside"><span className="eyebrow">STATUS</span><StatusBadge status={appointment.status} /><p className="aside-copy">This appointment was added on {new Date(appointment.createdAt).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}.</p></section>
      </aside>
      {confirmCancel && <ConfirmModal title="Cancel this appointment?" message="This booking will be marked as cancelled and can’t be restored." confirmLabel="Cancel appointment" loading={saving} onConfirm={() => void cancel()} onClose={() => setConfirmCancel(false)} />}
    </div>
  );
}
