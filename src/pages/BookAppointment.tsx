import { useState, type FormEvent } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Check, Clock3 } from "lucide-react";
import { apiErrorMessage } from "../api/client";
import { createAppointment } from "../api/endpoints";
import { SlotPicker } from "../components/SlotPicker";
import { useToast } from "../context/ToastContext";

function todayString(): string {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function tomorrowString(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

export function BookAppointment() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [date, setDate] = useState(tomorrowString);
  const [slot, setSlot] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!slot) {
      setError("Choose an available time to continue.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await createAppointment({ date, timeSlot: slot, title: title.trim() || "Appointment", notes: notes.trim() });
      showToast("Your appointment is confirmed.");
      navigate("/dashboard");
    } catch (requestError: unknown) {
      if (axios.isAxiosError(requestError) && requestError.response?.status === 409) {
        setError("Slot already booked. Choose another available time.");
        setSlot("");
        setRefreshKey((key) => key + 1);
      } else {
        setError(apiErrorMessage(requestError));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <main className="main-column form-main">
        <div className="page-heading"><div><span className="eyebrow">MAKE IT OFFICIAL</span><h1>Book an appointment<span className="heading-period">.</span></h1><p>Pick a day and find a time that works.</p></div></div>
        <form className="booking-form panel" onSubmit={(event) => void submit(event)}>
          <section className="form-section">
            <div className="form-section-heading"><span className="step-number">01</span><div><h2>Choose a date</h2><p>Choose today or a future date; past appointments aren’t allowed.</p></div></div>
            <label className="field-label" htmlFor="booking-date">DATE</label>
            <div className="date-input-wrap"><CalendarDays size={16} /><input id="booking-date" type="date" min={todayString()} value={date} onChange={(event) => { setDate(event.target.value); setSlot(""); }} required /></div>
          </section>
          <section className="form-section">
            <div className="form-section-heading"><span className="step-number">02</span><div><h2>Select a time</h2><p>Unavailable times are dimmed.</p></div></div>
            <SlotPicker date={date} value={slot} onChange={setSlot} refreshKey={refreshKey} />
          </section>
          <section className="form-section optional-fields">
            <div className="form-section-heading"><span className="step-number">03</span><div><h2>Add a few details</h2><p>Both fields are optional.</p></div></div>
            <label className="field-label" htmlFor="title">TITLE</label>
            <input id="title" placeholder="e.g. Project catch-up" value={title} maxLength={100} onChange={(event) => setTitle(event.target.value)} />
            <label className="field-label" htmlFor="notes">NOTES</label>
            <textarea id="notes" placeholder="Anything you’d like to remember…" value={notes} maxLength={1000} rows={3} onChange={(event) => setNotes(event.target.value)} />
          </section>
          {error && <div className="api-banner" role="alert">{error}</div>}
          <div className="booking-submit-row"><span><Clock3 size={14} /> {slot ? `${date} · ${slot}` : "No time selected"}</span><button className="button-primary" type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Booking…</> : <><Check size={15} /> Confirm booking</>}</button></div>
        </form>
      </main>
      <aside className="right-sidebar booking-aside">
        <section className="sidebar-section"><span className="eyebrow">A QUICK NOTE</span><h2>Clear the space.</h2><p className="aside-copy">Your calendar is better when it reflects what matters. Add a title or a note to make this booking easy to recognize later.</p></section>
        <section className="sidebar-section booking-guide"><span className="guide-number">01</span><p>Times are reserved when you confirm. If someone else takes a slot first, pick a different time.</p></section>
        <div className="sidebar-note"><span className="note-line" /><p>One thing at a time.<br /><em>You’re doing just fine.</em></p></div>
      </aside>
    </div>
  );
}
