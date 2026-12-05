import { Link } from "react-router-dom";
import StatusBadge from "../components/StatusBadge";
import { useOrders } from "../hooks/useOrders";
import { getErrorMessage } from "../lib/errors";
import { formatPrice } from "../lib/format";

export function formatOrderDate(value: string | null) {
  if (!value) return "";
  return new Date(value).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
}

// A short, readable order number made from the start of the id.
export function orderNumber(id: string) {
  return `#${id.slice(0, 8).toUpperCase()}`;
}

export default function Orders() {
  const { data: orders, isPending, isError, error, refetch } = useOrders();

  return (
    <div className="space-y-8">
      <h1 className="text-5xl sm:text-6xl">Your orders</h1>

      {isPending ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="brutal-card h-24 animate-pulse bg-bone" />
          ))}
        </div>
      ) : isError ? (
        <div className="brutal-card p-8 text-center">
          <p className="font-mono text-sm font-bold text-hot-coral">{getErrorMessage(error)}</p>
          <button onClick={() => refetch()} className="btn btn-coral btn-sm mt-5">
            Try again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="brutal-card p-10 text-center">
          <p className="font-serif text-3xl">No orders yet.</p>
          <p className="mt-2 text-ink/70">When you place an order it will show up here.</p>
          <Link to="/books" className="btn btn-primary mt-6">
            Browse books
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                to={`/orders/${order.id}`}
                className="brutal-card brutal-card-hover flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div className="space-y-1">
                  <p className="font-mono text-sm font-bold">{orderNumber(order.id)}</p>
                  <p className="font-mono text-xs uppercase tracking-wider text-ink/60">
                    {formatOrderDate(order.created_at)} &middot; {order.item_count}{" "}
                    {order.item_count === 1 ? "item" : "items"}
                  </p>
                </div>
                <div className="flex items-center gap-5">
                  <StatusBadge status={order.status} />
                  <span className="font-display text-xl font-bold">{formatPrice(order.total_price)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
