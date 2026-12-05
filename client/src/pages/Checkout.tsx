import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormField from "../components/FormField";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { usePlaceOrder } from "../hooks/useOrders";
import { getErrorMessage } from "../lib/errors";
import { formatPrice } from "../lib/format";

export default function Checkout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: cart, isPending, isError, error, refetch } = useCart();
  const placeOrder = usePlaceOrder();

  const [form, setForm] = useState({
    full_name: user?.name ?? "",
    phone: "",
    address_line: "",
    city: "",
    province: "",
    postal_code: "",
    notes: "",
  });

  const set =
    (field: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const { notes, ...shipping_address } = form;
    placeOrder.mutate(
      { shipping_address, notes },
      { onSuccess: (order) => navigate(`/orders/${order.id}`, { state: { placed: true } }) },
    );
  }

  // The order went through: we are about to move to the confirmation page.
  if (placeOrder.isSuccess) return null;

  if (isPending) {
    return (
      <div className="space-y-6">
        <h1 className="text-5xl sm:text-6xl">Checkout</h1>
        <div className="brutal-card h-64 animate-pulse bg-bone" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-5xl sm:text-6xl">Checkout</h1>
        <div className="brutal-card p-8 text-center">
          <p className="font-mono text-sm font-bold text-hot-coral">{getErrorMessage(error)}</p>
          <button onClick={() => refetch()} className="btn btn-coral btn-sm mt-5">
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-5xl sm:text-6xl">Checkout</h1>
        <div className="brutal-card p-10 text-center">
          <p className="font-serif text-3xl">Your cart is empty.</p>
          <Link to="/books" className="btn btn-primary mt-6">
            Browse books
          </Link>
        </div>
      </div>
    );
  }

  const hasProblem = cart.items.some((line) => line.stock <= 0 || line.quantity > line.stock);

  return (
    <div className="space-y-8">
      <h1 className="text-5xl sm:text-6xl">Checkout</h1>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <form id="checkout-form" onSubmit={handleSubmit} className="space-y-8">
          <section className="brutal-card space-y-5 p-6">
            <h2 className="text-2xl">Delivery details</h2>
            <FormField
              label="Full name"
              name="full_name"
              value={form.full_name}
              onChange={set("full_name")}
              autoComplete="name"
              required
            />
            <FormField
              label="Phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={set("phone")}
              autoComplete="tel"
              minLength={5}
              required
            />
            <FormField
              label="Address"
              name="address_line"
              value={form.address_line}
              onChange={set("address_line")}
              autoComplete="street-address"
              placeholder="House no., street, barangay"
              required
            />
            <div className="grid gap-5 sm:grid-cols-3">
              <FormField
                label="City"
                name="city"
                value={form.city}
                onChange={set("city")}
                autoComplete="address-level2"
                required
              />
              <FormField
                label="Province"
                name="province"
                value={form.province}
                onChange={set("province")}
                autoComplete="address-level1"
              />
              <FormField
                label="Postal code"
                name="postal_code"
                value={form.postal_code}
                onChange={set("postal_code")}
                autoComplete="postal-code"
                required
              />
            </div>
            <div>
              <label htmlFor="notes" className="form-label">
                Notes for the courier (optional)
              </label>
              <textarea
                id="notes"
                name="notes"
                value={form.notes}
                onChange={set("notes")}
                maxLength={1000}
                rows={3}
                className="form-input resize-y"
              />
            </div>
          </section>

          <section className="brutal-card space-y-3 p-6">
            <h2 className="text-2xl">Payment</h2>
            <div className="flex items-start gap-3 border-[3px] border-ink bg-acid-yellow p-4">
              <span
                aria-hidden="true"
                className="mt-1 h-4 w-4 shrink-0 rounded-full border-[3px] border-ink bg-ink"
              />
              <div>
                <p className="font-mono text-sm font-bold uppercase tracking-wider">Cash on delivery</p>
                <p className="text-sm">Pay in cash when your order arrives.</p>
              </div>
            </div>
          </section>
        </form>

        {/* Summary */}
        <aside className="brutal-card space-y-5 p-6 shadow-hard-lg lg:sticky lg:top-28">
          <h2 className="text-2xl">Your order</h2>
          <ul className="space-y-3">
            {cart.items.map((line) => (
              <li key={line.id} className="flex justify-between gap-4 text-sm">
                <span className="min-w-0">
                  <span className="line-clamp-2 font-medium">{line.title}</span>
                  <span className="font-mono text-xs text-ink/60">Qty {line.quantity}</span>
                </span>
                <span className="font-mono font-bold">{formatPrice(line.line_total)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-baseline justify-between border-t-[3px] border-ink pt-4">
            <span className="font-mono text-sm font-bold uppercase tracking-wider">Total</span>
            <span className="font-display text-3xl font-black">{formatPrice(cart.subtotal)}</span>
          </div>

          {hasProblem && (
            <p className="border-2 border-hot-coral px-2 py-1 font-mono text-xs font-bold text-hot-coral">
              Some items are out of stock.{" "}
              <Link to="/cart" className="underline">
                Fix your cart
              </Link>
            </p>
          )}
          {placeOrder.isError && (
            <p className="border-[3px] border-hot-coral bg-chalk px-3 py-2 font-mono text-sm font-bold text-hot-coral">
              {getErrorMessage(placeOrder.error)}
            </p>
          )}

          <button
            type="submit"
            form="checkout-form"
            disabled={placeOrder.isPending || hasProblem}
            className="btn btn-primary btn-lg btn-full"
          >
            {placeOrder.isPending ? "Placing order..." : "Place order"}
          </button>
          <Link
            to="/cart"
            className="block text-center font-mono text-xs font-bold uppercase tracking-wider underline underline-offset-4 hover:bg-acid-yellow"
          >
            Back to cart
          </Link>
        </aside>
      </div>
    </div>
  );
}
