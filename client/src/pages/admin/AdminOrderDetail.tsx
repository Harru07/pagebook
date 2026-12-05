import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import ConfirmDialog from "../../components/ConfirmDialog";
import StatusBadge from "../../components/StatusBadge";
import { useAdminOrder, useUpdateOrderStatus } from "../../hooks/useAdminOrders";
import { getErrorMessage } from "../../lib/errors";
import { formatPrice } from "../../lib/format";
import { formatOrderDate, orderNumber } from "../Orders";

function BackLink() {
  return (
    <Link
      to="/admin/orders"
      className="font-mono text-xs font-bold uppercase tracking-widest hover:bg-acid-yellow"
    >
      &larr; All orders
    </Link>
  );
}

export default function AdminOrderDetail() {
  const { id } = useParams();
  const { data: order, isPending, isError, error, refetch } = useAdminOrder(id);
  const update = useUpdateOrderStatus(id ?? "");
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
          {!notFound && (
            <button onClick={() => refetch()} className="btn btn-coral btn-sm mt-5">
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  const address = order.shipping_address;
  const isCod = order.payment_method === "cod";

  return (
    <div className="space-y-8">
      <BackLink />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-4xl sm:text-5xl">Order {orderNumber(order.id)}</h2>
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
            <li key={item.id} className="brutal-card flex flex-wrap items-center justify-between gap-3 p-5">
              <div className="min-w-0">
                {item.book_id && item.title ? (
                  <Link to={`/books/${item.book_id}`} className="font-serif text-lg hover:underline">
                    {item.title}
                  </Link>
                ) : (
                  <p className="font-serif text-lg italic text-ink/60">Book no longer available</p>
                )}
                <p className="mt-1 font-mono text-xs">
                  {item.quantity} &times; {formatPrice(item.unit_price)}
                </p>
              </div>
              <p className="font-display text-xl font-bold">{formatPrice(item.line_total)}</p>
            </li>
          ))}
        </ul>

        <aside className="space-y-6">
          {/* Status actions */}
          <div className="brutal-card space-y-4 p-6 shadow-hard-lg">
            <h3 className="text-2xl">Update status</h3>
            {order.allowed_next.length === 0 ? (
              <p className="font-mono text-xs uppercase tracking-wider text-ink/60">
                This order is finished. No further changes.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {order.allowed_next.map((next) =>
                  next === "cancelled" ? (
                    <button
                      key={next}
                      onClick={() => setConfirmingCancel(true)}
                      disabled={update.isPending}
                      className="btn btn-ghost btn-sm btn-full"
                    >
                      Cancel order
                    </button>
                  ) : (
                    <button
                      key={next}
                      onClick={() => update.mutate(next)}
                      disabled={update.isPending}
                      className="btn btn-primary btn-sm btn-full"
                    >
                      {update.isPending ? "Updating..." : `Mark as ${next}`}
                    </button>
                  ),
                )}
              </div>
            )}
            {isCod && order.allowed_next.includes("delivered") && (
              <p className="font-mono text-[0.7rem] uppercase tracking-wider text-ink/50">
                Marking it delivered also records the cash as paid.
              </p>
            )}
            {update.isError && <p className="form-error">{getErrorMessage(update.error)}</p>}
          </div>

          {/* Order details */}
          <div className="brutal-card space-y-5 p-6">
            <div className="flex items-baseline justify-between border-b-[3px] border-ink pb-4">
              <span className="font-mono text-sm font-bold uppercase tracking-wider">Total</span>
              <span className="font-display text-3xl font-black">{formatPrice(order.total_price)}</span>
            </div>

            <div>
              <h3 className="form-label">Customer</h3>
              <p className="font-medium">{order.customer_name ?? "Unknown"}</p>
              {order.customer_email && (
                <a href={`mailto:${order.customer_email}`} className="font-mono text-xs underline">
                  {order.customer_email}
                </a>
              )}
            </div>

            <div>
              <h3 className="form-label">Payment</h3>
              <p className="font-medium">{isCod ? "Cash on delivery" : (order.payment_method ?? "Not set")}</p>
              {order.payment_status && (
                <p className="font-mono text-xs uppercase tracking-wider text-ink/60">{order.payment_status}</p>
              )}
            </div>

            {address && (
              <div>
                <h3 className="form-label">Deliver to</h3>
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
                <h3 className="form-label">Notes</h3>
                <p className="whitespace-pre-line text-sm">{order.notes}</p>
              </div>
            )}
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmingCancel}
        title="Cancel this order?"
        message="The books go back on the shelf and the customer will see the order as cancelled. This can't be undone."
        confirmLabel="Cancel order"
        pendingLabel="Cancelling..."
        cancelLabel="Keep order"
        pending={update.isPending}
        onConfirm={() => update.mutate("cancelled", { onSettled: () => setConfirmingCancel(false) })}
        onCancel={() => setConfirmingCancel(false)}
      />
    </div>
  );
}
