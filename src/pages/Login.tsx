import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { login as loginRequest } from "../api/endpoints";
import { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

const schema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: "", password: "" });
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
      const response = await loginRequest(result.data);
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
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Good to see you.</h1>
        <p className="auth-intro">Sign in to pick up where you left off.</p>
        {apiError && <div className="api-banner" role="alert">{apiError}</div>}
        <form onSubmit={submit} noValidate>
          <label className="field-label" htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={values.email} aria-invalid={Boolean(errors.email)} onChange={(event) => setValues({ ...values, email: event.target.value })} />
          {errors.email && <span className="field-error">{errors.email}</span>}
          <label className="field-label" htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" placeholder="Your password" value={values.password} aria-invalid={Boolean(errors.password)} onChange={(event) => setValues({ ...values, password: event.target.value })} />
          {errors.password && <span className="field-error">{errors.password}</span>}
          <button className="button-primary auth-submit" type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Signing in…</> : "Sign in"}</button>
        </form>
        <p className="auth-switch">New to Appointly? <Link to="/signup">Create an account <span>↗</span></Link></p>
      </section>
      <p className="auth-footnote">YOUR TIME, WELL ARRANGED <span>·</span> APPOINTLY</p>
    </main>
  );
}
