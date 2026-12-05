import { Link, useSearchParams } from "react-router-dom";
import Pagination from "../../components/Pagination";
import StatusBadge from "../../components/StatusBadge";
import { ORDER_STATUSES, useAdminOrders } from "../../hooks/useAdminOrders";
import { getErrorMessage } from "../../lib/errors";
import { formatPrice } from "../../lib/format";
import { formatOrderDate, orderNumber } from "../Orders";

const pillClass = (active: boolean) =>
  `border-[3px] border-ink px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider transition ${
    active
      ? "bg-acid-yellow shadow-hard-sm"
      : "bg-chalk hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-bone hover:shadow-hard-sm"
  }`;

export default function AdminOrders() {
  // The filter and page live in the URL, like the catalog, so a filtered view can be bookmarked.
  const [params, setParams] = useSearchParams();
  const rawStatus = params.get("status") ?? "";
  const status = (ORDER_STATUSES as readonly string[]).includes(rawStatus) ? rawStatus : undefined;
  const page = Math.max(1, Number(params.get("page")) || 1);

  const { data, isPending, isError, error, refetch, isPlaceholderData } = useAdminOrders(status, page);

  function setFilter(next: string | undefined) {
    setParams(next ? { status: next } : {});
  }

  function setPage(next: number) {
    const copy = new URLSearchParams(params);
    if (next <= 1) copy.delete("page");
    else copy.set("page", String(next));
    setParams(copy);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => setFilter(undefined)} className={pillClass(!status)}>
          All
        </button>
        {ORDER_STATUSES.map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={pillClass(status === s)}>
            {s}
          </button>
        ))}
        {data && (
          <span className="ml-auto font-mono text-xs font-bold uppercase tracking-wider text-ink/60">
            {data.total} {data.total === 1 ? "order" : "orders"}
          </span>
        )}
      </div>

      {isPending ? (
        <div className="brutal-card h-64 animate-pulse bg-bone" />
      ) : isError ? (
        <div className="brutal-card p-8 text-center">
          <p className="font-mono text-sm font-bold text-hot-coral">{getErrorMessage(error)}</p>
          <button onClick={() => refetch()} className="btn btn-coral btn-sm mt-5">
            Try again
          </button>
        </div>
      ) : data.orders.length === 0 ? (
        <div className="brutal-card p-10 text-center">
          <p className="font-serif text-3xl">No orders {status ? `with status "${status}"` : "yet"}.</p>
          {status && (
            <button onClick={() => setFilter(undefined)} className="btn btn-primary btn-sm mt-5">
              Show all orders
            </button>
          )}
        </div>
      ) : (
        <>
          <div
            className={`brutal-card overflow-x-auto transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}
          >
            <table className="w-full min-w-[680px] text-left">
              <thead className="border-b-[3px] border-ink bg-bone font-mono text-[0.7rem] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Placed</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.orders.map((order) => (
                  <tr key={order.id} className="border-b-2 border-ink/15 last:border-b-0 hover:bg-acid-yellow/30">
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="font-mono text-sm font-bold underline underline-offset-4"
                      >
                        {orderNumber(order.id)}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{order.customer_name ?? "Unknown"}</p>
                      <p className="font-mono text-xs text-ink/60">{order.customer_email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{formatOrderDate(order.created_at)}</td>
                    <td className="px-4 py-3 font-mono text-sm">{order.item_count}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right font-display text-lg font-bold">
                      {formatPrice(order.total_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
