import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import BookThumb from "../components/BookThumb";
import ConfirmDialog from "../components/ConfirmDialog";
import StatusBadge from "../components/StatusBadge";
import { useCancelOrder, useOrder } from "../hooks/useOrders";
import { getErrorMessage } from "../lib/errors";
import { formatPrice } from "../lib/format";
import { formatOrderDate, orderNumber } from "./Orders";

function BackLink() {
  return (
    <Link
      to="/orders"
      className="font-mono text-xs font-bold uppercase tracking-widest hover:bg-acid-yellow"
    >
      &larr; All orders
    </Link>
  );
}

function paymentLabel(method: string | null) {
  if (method === "cod") return "Cash on delivery";
  return method ? method.toUpperCase() : "Not set";
}

export default function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const justPlaced = (location.state as { placed?: boolean } | null)?.placed === true;
  const { data: order, isPending, isError, error, refetch } = useOrder(id);
  const cancel = useCancelOrder(id ?? "");
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  if (isPending) {
    return (
      <div className="space-y-6">
        <BackLink />
        <div className="brutal-card h-72 animate-pulse bg-bone" />
      </div>
    );
  }

  if (isError) {
    const notFound = (error as { response?: { status?: number } }).response?.status === 404;
    return (
      <div className="space-y-6">
        <BackLink />
        <div className="brutal-card p-8 text-center">
          <p className="font-serif text-2xl">
            {notFound ? "We couldn't find that order." : getErrorMessage(error)}
          </p>
          {notFound ? (
            <Link to="/orders" className="btn btn-primary btn-sm mt-5">
              See your orders
            </Link>
          ) : (
            <button onClick={() => refetch()} className="btn btn-coral btn-sm mt-5">
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  const address = order.shipping_address;
  const canCancel = order.status === "pending";

  return (
    <div className="space-y-8">
      <BackLink />

      {justPlaced && (
        <div className="border-[3px] border-ink bg-neon-green p-5 shadow-hard-md">
          <p className="font-display text-2xl font-black">Order placed. Thank you!</p>
          <p className="mt-1 text-sm">
            Please prepare the exact amount in cash. You can follow its status on this page.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl">Order {orderNumber(order.id)}</h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-wider text-ink/60">
            Placed {formatOrderDate(order.created_at)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        {/* Items */}
        <ul className="space-y-4">
          {order.items.map((item) => (
            <li key={item.id} className="brutal-card flex gap-4 p-4 sm:gap-5">
              <div className="w-16 shrink-0 sm:w-20">
                <BookThumb src={item.cover_url} title={item.title} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  {item.book_id && item.title ? (
                    <Link to={`/books/${item.book_id}`} className="font-serif text-lg leading-tight hover:underline">
                      {item.title}
                    </Link>
                  ) : (
                    <p className="font-serif text-lg italic text-ink/60">Book no longer available</p>
                  )}
                  {item.author && <p className="text-sm text-ink/60">{item.author}</p>}
                  <p className="mt-1 font-mono text-xs">
                    {item.quantity} &times; {formatPrice(item.unit_price)}
                  </p>
                </div>
                <p className="font-display text-xl font-bold">{formatPrice(item.line_total)}</p>
              </div>
            </li>
          ))}
        </ul>

        {/* Details */}
        <aside className="brutal-card space-y-5 p-6 shadow-hard-lg">
          <div className="flex items-baseline justify-between border-b-[3px] border-ink pb-4">
            <span className="font-mono text-sm font-bold uppercase tracking-wider">Total</span>
            <span className="font-display text-3xl font-black">{formatPrice(order.total_price)}</span>
          </div>

          <div>
            <h2 className="form-label">Payment</h2>
            <p className="font-medium">{paymentLabel(order.payment_method)}</p>
            {order.payment_status && (
              <p className="font-mono text-xs uppercase tracking-wider text-ink/60">
                {order.payment_status}
              </p>
            )}
          </div>

          {address && (
            <div>
              <h2 className="form-label">Deliver to</h2>
              <p className="font-medium">{address.full_name}</p>
              <p className="text-sm">{address.address_line}</p>
              <p className="text-sm">
                {[address.city, address.province, address.postal_code].filter(Boolean).join(", ")}
              </p>
              <p className="font-mono text-xs text-ink/60">{address.phone}</p>
            </div>
          )}

          {order.notes && (
            <div>
              <h2 className="form-label">Notes</h2>
              <p className="whitespace-pre-line text-sm">{order.notes}</p>
            </div>
          )}

          {canCancel && (
            <div className="border-t-[3px] border-ink pt-5">
              <button onClick={() => setConfirmingCancel(true)} className="btn btn-ghost btn-sm btn-full">
                Cancel order
              </button>
              <p className="mt-2 font-mono text-[0.7rem] uppercase tracking-wider text-ink/50">
                You can cancel while the order is still pending.
              </p>
            </div>
          )}
          {cancel.isError && <p className="form-error">{getErrorMessage(cancel.error)}</p>}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmingCancel}
        title="Cancel this order?"
        message="The books go back on the shelf. This can't be undone."
        confirmLabel="Cancel order"
        pendingLabel="Cancelling..."
        cancelLabel="Keep order"
        pending={cancel.isPending}
        onConfirm={() => cancel.mutate(undefined, { onSettled: () => setConfirmingCancel(false) })}
        onCancel={() => setConfirmingCancel(false)}
      />
    </div>
  );
}
