import { useState } from "react";
import { Link } from "react-router-dom";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  useCart,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItem,
  type CartLine,
} from "../hooks/useCart";
import { getErrorMessage } from "../lib/errors";
import { formatPrice } from "../lib/format";

function CartCover({ line }: { line: CartLine }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="aspect-[2/3] overflow-hidden border-[3px] border-ink bg-bone">
      {line.cover_url && !failed ? (
        <img
          src={line.cover_url}
          alt={`Cover of ${line.title}`}
          onError={() => setFailed(true)}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth <= 1) setFailed(true);
          }}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center bg-electric-blue p-1 text-center font-display text-[0.6rem] font-black leading-tight text-chalk">
          {line.title}
        </div>
      )}
    </div>
  );
}

const stepButton =
  "h-9 w-9 font-mono text-lg font-bold transition-colors hover:bg-acid-yellow disabled:opacity-40 disabled:hover:bg-transparent";

export default function Cart() {
  const { data: cart, isPending, isError, error, refetch } = useCart();
  const update = useUpdateCartItem();
  const remove = useRemoveCartItem();
  const clear = useClearCart();
  const [confirmingClear, setConfirmingClear] = useState(false);

  const busy = update.isPending || remove.isPending;
  const actionError = update.isError
    ? update.error
    : remove.isError
      ? remove.error
      : clear.isError
        ? clear.error
        : null;

  if (isPending) {
    return (
      <div className="space-y-6">
        <h1 className="text-5xl sm:text-6xl">Your cart</h1>
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="brutal-card h-40 animate-pulse bg-bone" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-5xl sm:text-6xl">Your cart</h1>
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
        <h1 className="text-5xl sm:text-6xl">Your cart</h1>
        <div className="brutal-card p-10 text-center">
          <p className="font-serif text-3xl">Your cart is empty.</p>
          <p className="mt-2 text-ink/70">Find something good to read.</p>
          <Link to="/books" className="btn btn-primary mt-6">
            Browse books
          </Link>
        </div>
      </div>
    );
  }

  // A line is a problem if its book sold out or has fewer copies left than we hold.
  const hasProblem = cart.items.some((line) => line.stock <= 0 || line.quantity > line.stock);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-5xl sm:text-6xl">Your cart</h1>
        <p className="border-[3px] border-ink bg-acid-yellow px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider shadow-hard-sm">
          {cart.item_count} {cart.item_count === 1 ? "item" : "items"}
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <ul className="space-y-4">
            {cart.items.map((line) => {
              const soldOut = line.stock <= 0;
              const tooMany = !soldOut && line.quantity > line.stock;
              return (
                <li key={line.id} className="brutal-card flex gap-4 p-4 sm:gap-6 sm:p-5">
                  <Link to={`/books/${line.book_id}`} className="w-20 shrink-0 sm:w-24">
                    <CartCover line={line} />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      to={`/books/${line.book_id}`}
                      className="font-serif text-lg leading-tight hover:underline"
                    >
                      {line.title}
                    </Link>
                    <p className="text-sm text-ink/60">{line.author}</p>
                    <p className="mt-1 font-mono text-sm">{formatPrice(line.price)} each</p>

                    {(soldOut || tooMany) && (
                      <p className="mt-2 border-2 border-hot-coral px-2 py-1 font-mono text-xs font-bold text-hot-coral">
                        {soldOut ? "Out of stock. Remove it to continue." : `Only ${line.stock} left. Lower the quantity.`}
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                      <div className="flex items-center border-[3px] border-ink bg-chalk">
                        <button
                          aria-label="Decrease quantity"
                          disabled={busy || soldOut || line.quantity <= 1}
                          onClick={() =>
                            update.mutate({
                              bookId: line.book_id,
                              quantity: Math.max(1, Math.min(line.quantity - 1, line.stock)),
                            })
                          }
                          className={stepButton}
                        >
                          &minus;
                        </button>
                        <span className="min-w-10 border-x-[3px] border-ink px-2 py-1 text-center font-mono font-bold">
                          {line.quantity}
                        </span>
                        <button
                          aria-label="Increase quantity"
                          disabled={busy || line.quantity >= line.stock}
                          onClick={() => update.mutate({ bookId: line.book_id, quantity: line.quantity + 1 })}
                          className={stepButton}
                        >
                          +
                        </button>
                      </div>

                      <p className="font-display text-xl font-bold">{formatPrice(line.line_total)}</p>

                      <button
                        onClick={() => remove.mutate({ bookId: line.book_id })}
                        disabled={busy}
                        className="font-mono text-xs font-bold uppercase tracking-wider underline underline-offset-4 hover:bg-hot-coral hover:text-chalk disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {actionError !== null && (
            <p className="form-error mt-4">{getErrorMessage(actionError)}</p>
          )}

          <button onClick={() => setConfirmingClear(true)} className="btn btn-ghost btn-sm mt-6">
            Clear cart
          </button>
        </div>

        {/* Summary */}
        <aside className="brutal-card space-y-5 p-6 shadow-hard-lg lg:sticky lg:top-28">
          <h2 className="text-2xl">Summary</h2>
          <dl className="space-y-2 font-mono text-sm">
            <div className="flex justify-between">
              <dt>Items</dt>
              <dd className="font-bold">{cart.item_count}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t-[3px] border-ink pt-3">
              <dt className="uppercase tracking-wider">Subtotal</dt>
              <dd className="font-display text-3xl font-black">{formatPrice(cart.subtotal)}</dd>
            </div>
          </dl>
          {hasProblem && (
            <p className="border-2 border-hot-coral px-2 py-1 font-mono text-xs font-bold text-hot-coral">
              Fix the items marked above before checking out.
            </p>
          )}
          {hasProblem ? (
            <button disabled className="btn btn-primary btn-lg btn-full">
              Checkout
            </button>
          ) : (
            <Link to="/checkout" className="btn btn-primary btn-lg btn-full">
              Checkout
            </Link>
          )}
          <p className="font-mono text-[0.7rem] uppercase tracking-wider text-ink/50">
            Pay with cash on delivery.
          </p>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmingClear}
        title="Clear your cart?"
        message="This removes every book from your cart. Your wishlist is not affected."
        confirmLabel="Clear cart"
        pendingLabel="Clearing..."
        pending={clear.isPending}
        onConfirm={() => clear.mutate(undefined, { onSettled: () => setConfirmingClear(false) })}
        onCancel={() => setConfirmingClear(false)}
      />
    </div>
  );
}
