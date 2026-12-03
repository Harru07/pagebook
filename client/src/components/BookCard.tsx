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
         className="brutal-card brutal-card-hover group flex flex-col overflow-hidden"
      >
         <div className="relative aspect-[2/3] border-b-[3px] border-ink bg-bone">
            {book.cover_url && !imageFailed ? (
               <img
                  src={book.cover_url}
                  alt={`Cover of ${book.title}`}
                  loading="lazy"
                  onError={() => setImageFailed(true)}
                  onLoad={(e) => {
                     if (e.currentTarget.naturalWidth <= 1)
                        setImageFailed(true);
                  }}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
               />
            ) : (
               <div className="flex h-full items-center justify-center bg-electric-blue p-4 text-center font-display text-lg font-black text-chalk">
                  {book.title}
               </div>
            )}
            {discount > 0 && !outOfStock && (
               <span className="absolute left-2 top-2 border-2 border-ink bg-hot-coral px-2 py-0.5 font-mono text-xs font-bold text-chalk shadow-[2px_2px_0_var(--color-ink)]">
                  -{discount}%
               </span>
            )}
            {outOfStock && (
               <span className="absolute inset-x-0 bottom-0 border-t-[3px] border-ink bg-ink py-1 text-center font-mono text-xs font-bold uppercase tracking-widest text-acid-yellow">
                  Out of stock
               </span>
            )}
         </div>

         <div className="flex flex-1 flex-col gap-1.5 p-4">
            {book.genre_name && (
               <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-hot-coral">
                  {book.genre_name}
               </span>
            )}
            <h3 className="line-clamp-2 font-serif text-base font-normal leading-tight tracking-normal">
               {book.title}
            </h3>
            <p className="line-clamp-1 text-sm text-ink/60">{book.author}</p>

            <div className="mt-auto pt-3">
               {(book.review_count ?? 0) > 0 && (
                  <p className="mb-1 font-mono text-xs">
                     <span className="bg-acid-yellow px-1 font-bold">
                        &#9733; {book.average_rating.toFixed(1)}
                     </span>{" "}
                     <span className="text-ink/50">({book.review_count})</span>
                  </p>
               )}
               <p className="flex items-baseline gap-2">
                  <span className="font-display text-xl font-bold">
                     {formatPrice(book.price)}
                  </span>
                  {discount > 0 && (
                     <span className="font-mono text-xs text-ink/40 line-through">
                        {formatPrice(book.original_price!)}
                     </span>
                  )}
               </p>
            </div>
         </div>
      </Link>
   );
}

// A placeholder card shown while the first page of books is loading.
export function BookCardSkeleton() {
   return (
      <div className="brutal-card animate-pulse overflow-hidden">
         <div className="aspect-[2/3] border-b-[3px] border-ink bg-bone" />
         <div className="space-y-2 p-4">
            <div className="h-3 w-1/3 bg-bone" />
            <div className="h-4 w-4/5 bg-bone" />
            <div className="h-3 w-1/2 bg-bone" />
            <div className="h-5 w-1/3 bg-bone" />
         </div>
      </div>
   );
}
