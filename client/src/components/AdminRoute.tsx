import type { ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

// Shows the admin pages only to admins. This hides the screens; the real protection
// is on the server, which rejects admin requests from anyone who isn't an admin.
export default function AdminRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="font-mono text-sm uppercase tracking-widest">Loading...</p>;
  }
  if (!user) return <Navigate to="/login" replace />;

  if (user.role !== "admin") {
    return (
      <div className="brutal-card mx-auto max-w-lg p-10 text-center">
        <p className="font-serif text-3xl">Admins only.</p>
        <p className="mt-2 text-ink/70">You don't have access to this area.</p>
        <Link to="/" className="btn btn-primary mt-6">
          Back home
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
