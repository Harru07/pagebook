import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import FormField from "../components/FormField";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../lib/errors";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already logged in? No need to see this page.
  if (user) return <Navigate to={from} replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="brutal-card mx-auto max-w-md p-8 shadow-hard-lg">
      <h1 className="text-4xl">Log in</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="border-[3px] border-hot-coral bg-chalk px-3 py-2 font-mono text-sm font-bold text-hot-coral shadow-coral">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary btn-full"
        >
          {submitting ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm">
        New here?{" "}
        <Link to="/register" className="font-bold text-electric-blue underline decoration-2 underline-offset-4 hover:bg-acid-yellow hover:text-ink">
          Create an account
        </Link>
      </p>
    </div>
  );
}
