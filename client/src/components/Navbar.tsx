import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `border-b-2 py-1.5 font-mono text-xs font-bold uppercase tracking-widest transition-colors ${
    isActive
      ? "border-acid-yellow text-acid-yellow"
      : "border-transparent text-chalk hover:border-acid-yellow hover:text-acid-yellow"
  }`;

// The loud yellow button with a coral offset shadow (Cart and Sign up).
const yellowButton =
  "border-[3px] border-ink bg-acid-yellow px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0_var(--color-hot-coral)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_var(--color-hot-coral)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";

const outlineButton =
  "border-2 border-bone px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-bone transition-colors hover:bg-bone hover:text-ink";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const { data: cart } = useCart();
  const cartCount = user ? (cart?.item_count ?? 0) : 0;

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-10 border-b-[5px] border-acid-yellow bg-ink">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
        <Link
          to="/"
          className="font-display text-2xl font-black tracking-tight text-acid-yellow transition-transform hover:-skew-x-6"
        >
          Leaf<span className="italic text-chalk">&amp;Ink</span>
        </Link>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/books" className={linkClass}>
            Books
          </NavLink>
          <NavLink to="/cart" className={yellowButton}>
            Cart
            {cartCount > 0 && (
              <span className="ml-2 inline-block min-w-5 bg-ink px-1 text-center text-chalk">
                {cartCount}
              </span>
            )}
          </NavLink>

          {/* While we check a saved login, show nothing here to avoid a flicker. */}
          {!loading &&
            (user ? (
              <>
                {user.role === "admin" && (
                  <NavLink to="/admin" className={linkClass}>
                    Admin
                  </NavLink>
                )}
                <NavLink to="/orders" className={linkClass}>
                  Orders
                </NavLink>
                <span className="hidden font-mono text-xs uppercase tracking-wider text-bone sm:inline">
                  Hi, {user.name.split(" ")[0]}
                </span>
                <button onClick={handleLogout} className={outlineButton}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>
                  Log in
                </NavLink>
                <Link to="/register" className={outlineButton}>
                  Sign up
                </Link>
              </>
            ))}
        </div>
      </nav>
    </header>
  );
}
