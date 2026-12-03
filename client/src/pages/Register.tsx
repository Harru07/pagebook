import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import FormField from "../components/FormField";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../lib/errors";

export default function Register() {
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setSubmitting(true);
    try {
      setSuccess(await register(name, email, password));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="brutal-card mx-auto max-w-md p-8 text-center shadow-hard-lg">
        <h1 className="text-4xl">Almost there!</h1>
        <p className="mt-4 border-[3px] border-ink bg-neon-green px-3 py-2 font-mono text-sm font-bold">{success}</p>
        <Link to="/login" className="mt-6 inline-block font-bold text-electric-blue underline decoration-2 underline-offset-4 hover:bg-acid-yellow hover:text-ink">
          Go to log in
        </Link>
      </div>
    );
  }

  return (
    <div className="brutal-card mx-auto max-w-md p-8 shadow-hard-lg">
      <h1 className="text-4xl">Create an account</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <FormField
          label="Full name"
          name="name"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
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
          label="Password (at least 8 characters)"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <FormField
          label="Confirm password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {error && <p className="border-[3px] border-hot-coral bg-chalk px-3 py-2 font-mono text-sm font-bold text-hot-coral shadow-coral">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary btn-full"
        >
          {submitting ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm">
        Already have an account?{" "}
        <Link to="/login" className="font-bold text-electric-blue underline decoration-2 underline-offset-4 hover:bg-acid-yellow hover:text-ink">
          Log in
        </Link>
      </p>
    </div>
  );
}
