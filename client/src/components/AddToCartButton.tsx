import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useAddToCart, useCart } from "../hooks/useCart";
import { getErrorMessage } from "../lib/errors";

export default function AddToCartButton({ bookId, stock }: { bookId: string; stock: number }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: cart } = useCart();
  const add = useAddToCart();

  const inCart = cart?.items.find((item) => item.book_id === bookId)?.quantity ?? 0;
  const soldOut = stock <= 0;
  const maxed = !soldOut && inCart >= stock;

  function handleClick() {
    // Logged-out visitors are sent to log in first.
    if (!user) return navigate("/login");
    add.mutate({ bookId });
  }

  let label = "Add to cart";
  if (soldOut) label = "Out of stock";
  else if (maxed) label = "All copies in your cart";
  else if (add.isPending) label = "Adding...";

  return (
    <div>
      <button onClick={handleClick} disabled={soldOut || maxed || add.isPending} className="btn btn-primary">
        {label}
      </button>
      {inCart > 0 && (
        <p className="mt-2 font-mono text-xs uppercase tracking-wider">
          {inCart} in your cart &middot;{" "}
          <Link to="/cart" className="font-bold underline underline-offset-2 hover:bg-acid-yellow">
            View cart
          </Link>
        </p>
      )}
      {add.isError && <p className="form-error mt-2">{getErrorMessage(add.error)}</p>}
    </div>
  );
}
