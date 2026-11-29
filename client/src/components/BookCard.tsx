import { useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../lib/format";
import type { Book } from "../lib/types";

export default function BookCard({ book }: { book: Book }) {
  const [imageFailed, setImageFailed] = useState(false);
  const outOfStock = (book.stock ?? 0) <= 0;
  const discount =
    book.original_price && book.original_price > book.price
      ? Math.round((1 - book.price / book.original_price) * 100)
      : 0;

  return (
    <Link
      to={`/books/${book.id}`}
      className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[2/3] bg-stone-100">
        {book.cover_url && !imageFailed ? (
          <img
            src={book.cover_url}
            alt={`Cover of ${book.title}`}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center text-sm font-medium text-stone-400">
            {book.title}
          </div>
        )}
        {discount > 0 && !outOfStock && (
          <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
            -{discount}%
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-x-0 bottom-0 bg-stone-900/80 py-1 text-center text-xs font-medium text-white">
            Out of stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        {book.genre_name && (
          <span className="mb-1 text-xs font-medium uppercase tracking-wide text-emerald-700">
            {book.genre_name}
          </span>
        )}
        <h3 className="line-clamp-2 font-semibold text-stone-900 group-hover:text-emerald-700">
          {book.title}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-sm text-stone-500">{book.author}</p>

        <div className="mt-auto pt-3">
          {(book.review_count ?? 0) > 0 && (
            <p className="mb-1 text-sm text-amber-600">
              &#9733; {book.average_rating.toFixed(1)}{" "}
              <span className="text-stone-400">({book.review_count})</span>
            </p>
          )}
          <p className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-stone-900">{formatPrice(book.price)}</span>
            {discount > 0 && (
              <span className="text-sm text-stone-400 line-through">
                {formatPrice(book.original_price!)}
              </span>
            )}
          </p>
        </div>
      </div>
    </Link>
  );
}

// A gray placeholder card shown while the first page of books is loading.
export function BookCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="aspect-[2/3] bg-stone-200" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-1/3 rounded bg-stone-200" />
        <div className="h-4 w-4/5 rounded bg-stone-200" />
        <div className="h-3 w-1/2 rounded bg-stone-200" />
        <div className="h-5 w-1/3 rounded bg-stone-200" />
      </div>
    </div>
  );
}
