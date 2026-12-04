import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToggleWishlist, useWishlist } from "../hooks/useWishlist";
import { getErrorMessage } from "../lib/errors";

export default function WishlistButton({ bookId }: { bookId: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: wishlist } = useWishlist(!!user);
  const toggle = useToggleWishlist();

  const saved = wishlist?.some((item) => item.book.id === bookId) ?? false;

  function handleClick() {
    // Logged-out visitors are sent to log in first.
    if (!user) return navigate("/login");
    toggle.mutate({ bookId, saved });
  }

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={toggle.isPending}
        aria-pressed={saved}
        className={`btn ${saved ? "btn-coral" : "btn-ghost bg-chalk hover:bg-ink hover:text-chalk"}`}
      >
        <span aria-hidden="true">{saved ? "\u2665" : "\u2661"}</span>
        {saved ? "Saved to wishlist" : "Add to wishlist"}
      </button>
      {toggle.isError && (
        <p className="form-error mt-2">{getErrorMessage(toggle.error)}</p>
      )}
    </div>
  );
}
