import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, LogOut, Mail, Phone, UserRound } from "lucide-react";
import { apiErrorMessage } from "../api/client";
import { getProfile } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import type { AuthUser } from "../types";

export function Profile() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<AuthUser | null>(user);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getProfile().then((value) => {
      if (!active) return;
      setProfile(value);
      refreshUser(value);
    }).catch((requestError: unknown) => {
      if (active) setError(apiErrorMessage(requestError));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [refreshUser]);

  const signOut = () => {
    logout();
    showToast("You’ve been signed out.");
    navigate("/login");
  };

  return (
    <div className="dashboard-layout">
      <main className="main-column form-main">
        <div className="page-heading"><div><span className="eyebrow">YOUR ACCOUNT</span><h1>Profile<span className="heading-period">.</span></h1><p>A few details about you.</p></div></div>
        {error && <div className="api-banner" role="alert">{error}</div>}
        <section className="profile-card panel">
          {loading && !profile ? <div className="profile-skeleton"><span /><span /><span /></div> : profile && <>
            <div className="profile-identity"><span className="profile-avatar">{profile.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span><div><span className="eyebrow">MEMBER PROFILE</span><h2>{profile.name}</h2><p>Appointly member</p></div></div>
            <div className="profile-details">
              <div><span className="profile-detail-icon"><UserRound size={15} /></span><div><span>FULL NAME</span><strong>{profile.name}</strong></div></div>
              <div><span className="profile-detail-icon"><Mail size={15} /></span><div><span>EMAIL ADDRESS</span><strong>{profile.email}</strong></div></div>
              <div><span className="profile-detail-icon"><Phone size={15} /></span><div><span>PHONE</span><strong>{profile.phone || "Not provided"}</strong></div></div>
              <div><span className="profile-detail-icon"><CalendarDays size={15} /></span><div><span>MEMBER SINCE</span><strong>{profile.createdAt ? new Date(profile.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" }) : "—"}</strong></div></div>
            </div>
            <button className="profile-logout" type="button" onClick={signOut}><LogOut size={15} /> Logout</button>
          </>}
        </section>
      </main>
      <aside className="right-sidebar booking-aside"><section className="sidebar-section"><span className="eyebrow">ACCOUNT DETAILS</span><h2>Just you.</h2><p className="aside-copy">Your profile information is kept private and is used to manage your Appointly account.</p></section></aside>
    </div>
  );
}
