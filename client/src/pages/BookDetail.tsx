import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useBook } from "../hooks/useBook";
import { getErrorMessage } from "../lib/errors";
import { formatPrice } from "../lib/format";
import type { Book } from "../lib/types";

function BackLink() {
   return (
      <Link
         to="/books"
         className="font-mono text-xs font-bold uppercase tracking-widest hover:bg-acid-yellow"
      >
         &larr; All books
      </Link>
   );
}

function DetailSkeleton() {
   return (
      <div className="grid animate-pulse gap-10 md:grid-cols-[320px_1fr]">
         <div className="brutal-card aspect-[2/3] bg-bone" />
         <div className="space-y-4">
            <div className="h-4 w-24 bg-bone" />
            <div className="h-14 w-4/5 bg-bone" />
            <div className="h-5 w-1/3 bg-bone" />
            <div className="h-10 w-40 bg-bone" />
            <div className="h-32 w-full bg-bone" />
         </div>
      </div>
   );
}

function Cover({ book }: { book: Book }) {
   const [failed, setFailed] = useState(false);
   return (
      <div className="brutal-card aspect-[2/3] overflow-hidden shadow-hard-lg">
         {book.cover_url && !failed ? (
            <img
               src={book.cover_url}
               alt={`Cover of ${book.title}`}
               onError={() => setFailed(true)}
               onLoad={(e) => {
                  if (e.currentTarget.naturalWidth <= 1) setFailed(true);
               }}
               className="h-full w-full object-cover"
            />
         ) : (
            <div className="flex h-full items-center justify-center bg-electric-blue p-6 text-center font-display text-2xl font-black text-chalk">
               {book.title}
            </div>
         )}
      </div>
   );
}

function StockLabel({ stock }: { stock: number }) {
   if (stock <= 0) {
      return (
         <span className="border-[3px] border-ink bg-ink px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-acid-yellow">
            Out of stock
         </span>
      );
   }
   const low = stock <= 5;
   return (
      <span
         className={`border-[3px] border-ink px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider ${
            low ? "bg-hot-coral text-chalk" : "bg-neon-green"
         }`}
      >
         {low ? `Only ${stock} left` : "In stock"}
      </span>
   );
}

export default function BookDetail() {
   const { id } = useParams();
   const { data: book, isPending, isError, error, refetch } = useBook(id);

   if (isPending) return <DetailSkeleton />;

   if (isError) {
      const notFound =
         (error as { response?: { status?: number } }).response?.status === 404;
      return (
         <div className="space-y-6">
            <BackLink />
            <div className="brutal-card p-8 text-center">
               <p className="font-serif text-2xl">
                  {notFound
                     ? "We couldn't find that book."
                     : getErrorMessage(error)}
               </p>
               {notFound ? (
                  <Link to="/books" className="btn btn-primary btn-sm mt-5">
                     Browse all books
                  </Link>
               ) : (
                  <button
                     onClick={() => refetch()}
                     className="btn btn-coral btn-sm mt-5"
                  >
                     Try again
                  </button>
               )}
            </div>
         </div>
      );
   }

   const stock = book.stock ?? 0;
   const discount =
      book.original_price && book.original_price > book.price
         ? Math.round((1 - book.price / book.original_price) * 100)
         : 0;

   const details: [string, string | number | null][] = [
      ["Publisher", book.publisher],
      ["Published", book.published_year],
      ["Pages", book.pages],
      ["Language", book.language],
      ["ISBN", book.isbn],
   ];
   const shownDetails = details.filter(
      ([, value]) => value !== null && value !== "",
   );

   return (
      <div className="space-y-8">
         <BackLink />

         <div className="grid gap-10 md:grid-cols-[320px_1fr] lg:grid-cols-[360px_1fr]">
            <div className="mx-auto w-full max-w-xs md:max-w-none">
               <Cover book={book} />
            </div>

            <div>
               <div className="flex flex-wrap items-center gap-2">
                  {book.genre_name && (
                     <Link
                        to={`/books?genre=${book.genre_slug ?? ""}`}
                        className="border-[3px] border-ink bg-chalk px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-hot-coral transition hover:bg-acid-yellow hover:text-ink"
                     >
                        {book.genre_name}
                     </Link>
                  )}
                  {book.bestseller && (
                     <span className="border-[3px] border-ink bg-electric-blue px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-chalk">
                        Bestseller
                     </span>
                  )}
                  {book.new_arrival && (
                     <span className="border-[3px] border-ink bg-neon-green px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider">
                        New
                     </span>
                  )}
               </div>

               <h1 className="mt-4 text-4xl leading-[1.02] sm:text-5xl lg:text-6xl">
                  {book.title}
               </h1>
               <p className="mt-3 font-serif text-xl">
                  by <span className="italic">{book.author}</span>
               </p>

               {(book.review_count ?? 0) > 0 && (
                  <p className="mt-3 font-mono text-sm">
                     <span className="bg-acid-yellow px-1.5 font-bold">
                        &#9733; {book.average_rating.toFixed(1)}
                     </span>{" "}
                     <span className="text-ink/60">
                        ({book.review_count}{" "}
                        {book.review_count === 1 ? "review" : "reviews"})
                     </span>
                  </p>
               )}

               <div className="mt-8 flex flex-wrap items-center gap-4">
                  <p className="flex items-baseline gap-3">
                     <span className="font-display text-4xl font-black">
                        {formatPrice(book.price)}
                     </span>
                     {discount > 0 && (
                        <span className="font-mono text-sm text-ink/40 line-through">
                           {formatPrice(book.original_price!)}
                        </span>
                     )}
                  </p>
                  {discount > 0 && stock > 0 && (
                     <span className="border-2 border-ink bg-hot-coral px-2 py-0.5 font-mono text-xs font-bold text-chalk shadow-[2px_2px_0_var(--color-ink)]">
                        -{discount}%
                     </span>
                  )}
                  <StockLabel stock={stock} />
               </div>

               {book.description && (
                  <p className="mt-8 max-w-2xl text-lg leading-relaxed">
                     {book.description}
                  </p>
               )}

               {shownDetails.length > 0 && (
                  <dl className="brutal-card mt-8 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-4 p-5 sm:grid-cols-3">
                     {shownDetails.map(([label, value]) => (
                        <div key={label}>
                           <dt className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-ink/50">
                              {label}
                           </dt>
                           <dd className="mt-0.5 break-words font-medium">
                              {value}
                           </dd>
                        </div>
                     ))}
                  </dl>
               )}
            </div>
         </div>
      </div>
   );
}
