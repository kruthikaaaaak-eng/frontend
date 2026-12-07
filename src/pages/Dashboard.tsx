import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownUp, CalendarDays, Filter, Search } from "lucide-react";
import { apiErrorMessage } from "../api/client";
import { cancelAppointment, getAppointments } from "../api/endpoints";
import { ActivityTimeline } from "../components/ActivityTimeline";
import { AppointmentCard } from "../components/AppointmentCard";
import { AppointmentTable } from "../components/AppointmentTable";
import { ConfirmModal } from "../components/ConfirmModal";
import { FeaturedAppointmentCard } from "../components/FeaturedAppointmentCard";
import { StatCard } from "../components/StatCard";
import { UsageChart, type BookingDay } from "../components/UsageChart";
import { useToast } from "../context/ToastContext";
import type { ActivityEvent, Appointment, AppointmentStatus } from "../types";

type StatusFilter = "All" | AppointmentStatus;

function isUpcoming(appointment: Appointment): boolean {
  return new Date(`${appointment.date}T${appointment.timeSlot}`).getTime() >= Date.now()
    && (appointment.status === "Pending" || appointment.status === "Confirmed");
}

function chartData(appointments: Appointment[]): BookingDay[] {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return date;
  });
  return days.map((date) => {
    const key = date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const dayKey = date.toISOString().slice(0, 10);
    return {
      day: key,
      count: appointments.filter((appointment) => appointment.createdAt.slice(0, 10) === dayKey).length,
    };
  });
}

function activityData(appointments: Appointment[]): ActivityEvent[] {
  return appointments.flatMap((appointment) => {
    const booked: ActivityEvent = {
      id: `${appointment.id}-created`,
      label: `Booked ${appointment.title || "an appointment"}`,
      date: appointment.date,
      timestamp: appointment.createdAt,
      status: appointment.status,
    };
    if (appointment.status === "Cancelled") {
      return [booked, {
        id: `${appointment.id}-cancelled`,
        label: `Cancelled ${appointment.title || "an appointment"}`,
        date: appointment.date,
        timestamp: appointment.updatedAt,
        status: appointment.status,
      }];
    }
    if (appointment.updatedAt !== appointment.createdAt) {
      return [booked, {
        id: `${appointment.id}-updated`,
        label: `Updated ${appointment.title || "an appointment"}`,
        date: appointment.date,
        timestamp: appointment.updatedAt,
        status: appointment.status,
      }];
    }
    return [booked];
  }).sort((left, right) => right.timestamp.localeCompare(left.timestamp)).slice(0, 6);
}

export function Dashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [pendingCancel, setPendingCancel] = useState<Appointment | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const { showToast } = useToast();

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setAppointments(await getAppointments());
    } catch (requestError: unknown) {
      setError(apiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadAppointments(); }, [loadAppointments]);

  const upcoming = useMemo(
    () => appointments.filter(isUpcoming).sort((a, b) => `${a.date} ${a.timeSlot}`.localeCompare(`${b.date} ${b.timeSlot}`)),
    [appointments],
  );
  const featured = upcoming[0];
  const filtered = appointments
    .filter((appointment) => appointment.id !== featured?.id)
    .filter((appointment) => statusFilter === "All" || appointment.status === statusFilter)
    .filter((appointment) => appointment.title.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => `${a.date} ${a.timeSlot}`.localeCompare(`${b.date} ${b.timeSlot}`));
  const events = useMemo(() => activityData(appointments), [appointments]);

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setCancelling(true);
    try {
      await cancelAppointment(pendingCancel.id);
      setPendingCancel(null);
      showToast("Appointment cancelled.");
      await loadAppointments();
    } catch (requestError: unknown) {
      showToast(apiErrorMessage(requestError), "error");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <main className="main-column">
        <div className="page-heading">
          <div><span className="eyebrow">YOUR SCHEDULE</span><h1>My appointments<span className="heading-period">.</span></h1><p>All the things you’ve made time for.</p></div>
          <div className="heading-controls">
            <label className="search-control"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title" aria-label="Search appointments by title" /></label>
            <label className="filter-control" aria-label="Filter appointments by status"><Filter size={15} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}><option>All</option><option>Pending</option><option>Confirmed</option><option>Cancelled</option><option>Completed</option></select></label>
          </div>
        </div>

        {error && <div className="api-banner page-error" role="alert">{error}<button type="button" onClick={() => void loadAppointments()}>Retry</button></div>}
        {loading ? <div className="featured-skeleton" aria-label="Loading appointments" /> : featured ? (
          <section className="featured-section"><div className="section-title"><h2>Next up</h2><span className="section-index">01 / {upcoming.length.toString().padStart(2, "0")}</span></div><FeaturedAppointmentCard appointment={featured} onCancel={setPendingCancel} /></section>
        ) : !error ? (
          <section className="empty-feature"><span className="empty-icon"><CalendarDays size={20} /></span><div><h2>Nothing on the calendar.</h2><p>Your next appointment can start right here.</p></div><Link to="/book" className="button-primary">Book an appointment <ArrowDownUp size={14} /></Link></section>
        ) : null}

        <section className="appointments-section">
          <div className="section-title"><h2>Coming up &amp; recent</h2><span className="section-index">{filtered.length.toString().padStart(2, "0")} ENTRIES</span></div>
          {loading ? <div className="card-grid">{[0, 1].map((item) => <div className="small-skeleton" key={item} />)}</div> : (
            <div className="card-grid">{filtered.length ? filtered.map((appointment) => <AppointmentCard appointment={appointment} key={appointment.id} />) : <p className="empty-list">No matching appointments.</p>}</div>
          )}
        </section>

        <section className="history-section">
          <div className="section-title"><h2>Booking history</h2><span className="section-index">LATEST FIRST</span></div>
          {loading ? <div className="table-skeleton" /> : <AppointmentTable appointments={[...appointments].sort((a, b) => `${b.date} ${b.timeSlot}`.localeCompare(`${a.date} ${a.timeSlot}`))} />}
        </section>
      </main>

      <aside className="right-sidebar">
        <section className="sidebar-section overview-section">
          <div className="sidebar-title"><div><span className="eyebrow">AT A GLANCE</span><h2>Overview</h2></div><span className="status-live">LIVE</span></div>
          <div className="stats-row">
            <StatCard label="UPCOMING" value={appointments.filter(isUpcoming).length} />
            <StatCard label="COMPLETED" value={appointments.filter((item) => item.status === "Completed").length} accent="lime" />
            <StatCard label="CANCELLED" value={appointments.filter((item) => item.status === "Cancelled").length} accent="ember" />
          </div>
          <div className="chart-heading"><span>BOOKINGS / 7 DAYS</span><span>01—07</span></div>
          <UsageChart data={chartData(appointments)} />
        </section>
        <section className="sidebar-section activity-section">
          <div className="sidebar-title"><div><span className="eyebrow">THE PAPER TRAIL</span><h2>Activity</h2></div><span className="activity-count">{events.length.toString().padStart(2, "0")}</span></div>
          {loading ? <div className="activity-loading">Loading activity…</div> : <ActivityTimeline events={events} />}
        </section>
        <div className="sidebar-note"><span className="note-line" /><p>Good planning makes<br /><em>space for everything.</em></p></div>
      </aside>

      {pendingCancel && <ConfirmModal title="Cancel this appointment?" message={`Your ${pendingCancel.title || "appointment"} on ${pendingCancel.date} at ${pendingCancel.timeSlot} will be marked as cancelled.`} confirmLabel="Cancel appointment" loading={cancelling} onConfirm={() => void confirmCancel()} onClose={() => setPendingCancel(null)} />}
    </div>
  );
}
