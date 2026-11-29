import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "bg-emerald-50 text-emerald-700"
      : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
  }`;

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-emerald-700">
          Leaf&amp;Ink
        </Link>
        <div className="flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/books" className={linkClass}>
            Books
          </NavLink>
          <NavLink to="/cart" className={linkClass}>
            Cart
          </NavLink>

          {/* While we check a saved login, show nothing here to avoid a flicker. */}
          {!loading &&
            (user ? (
              <>
                <span className="hidden px-3 text-sm text-stone-500 sm:inline">
                  Hi, {user.name.split(" ")[0]}
                </span>
                <button
                  onClick={handleLogout}
                  className="rounded-md px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>
                  Log in
                </NavLink>
                <Link
                  to="/register"
                  className="ml-1 rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800"
                >
                  Sign up
                </Link>
              </>
            ))}
        </div>
      </nav>
    </header>
  );
}
