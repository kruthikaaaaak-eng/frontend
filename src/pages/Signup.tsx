import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { signup as signupRequest } from "../api/endpoints";
import { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Use at least 6 characters."),
  phone: z.string().trim().optional(),
});

export function Signup() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: "", email: "", password: "", phone: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError("");
    const result = schema.safeParse(values);
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const response = await signupRequest(result.data);
      login(response.token, response.user);
      navigate("/dashboard", { replace: true });
    } catch (error: unknown) {
      setApiError(apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <Link to="/login" className="brand auth-brand"><span className="brand-mark">a<span>.</span></span><span>Appointly</span></Link>
      <section className="auth-panel">
        <span className="eyebrow">A BETTER WAY TO PLAN</span>
        <h1>Make time for it.</h1>
        <p className="auth-intro">Create your account and keep every appointment in view.</p>
        {apiError && <div className="api-banner" role="alert">{apiError}</div>}
        <form onSubmit={submit} noValidate>
          <label className="field-label" htmlFor="name">Full name</label>
          <input id="name" autoComplete="name" placeholder="Your name" value={values.name} aria-invalid={Boolean(errors.name)} onChange={(event) => setValues({ ...values, name: event.target.value })} />
          {errors.name && <span className="field-error">{errors.name}</span>}
          <label className="field-label" htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={values.email} aria-invalid={Boolean(errors.email)} onChange={(event) => setValues({ ...values, email: event.target.value })} />
          {errors.email && <span className="field-error">{errors.email}</span>}
          <label className="field-label" htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" value={values.password} aria-invalid={Boolean(errors.password)} onChange={(event) => setValues({ ...values, password: event.target.value })} />
          {errors.password && <span className="field-error">{errors.password}</span>}
          <label className="field-label" htmlFor="phone">Phone <span className="optional-label">OPTIONAL</span></label>
          <input id="phone" type="tel" autoComplete="tel" placeholder="Your phone number" value={values.phone} onChange={(event) => setValues({ ...values, phone: event.target.value })} />
          <button className="button-primary auth-submit" type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Creating account…</> : "Create account"}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in <span>↗</span></Link></p>
      </section>
      <p className="auth-footnote">YOUR TIME, WELL ARRANGED <span>·</span> APPOINTLY</p>
    </main>
  );
}
