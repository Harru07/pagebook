import { Link } from "react-router-dom";
import BookCard from "../components/BookCard";
import { useAuth } from "../hooks/useAuth";
import { useBooks } from "../hooks/useCatalog";

const TICKER_WORDS = ["Fantasy", "Fiction", "Children", "Biography", "Cash on delivery", "New arrivals"];
const TILE_COLORS = ["bg-acid-yellow", "bg-hot-coral", "bg-electric-blue"];

export default function Home() {
  const { user } = useAuth();
  // The six newest books: they fill the hero collage and the "new arrivals" shelf below.
  const { data } = useBooks({ sort: "created_at", order: "desc", page: 1, limit: 6 });
  const books = data?.books ?? [];

  return (
    <>
      <section className="relative grid overflow-hidden bg-ink pb-12 lg:grid-cols-2">
        {/* Left: the pitch */}
        <div className="relative z-10 flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-16 lg:py-24">
          <p className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-acid-yellow before:h-0.5 before:w-10 before:bg-acid-yellow">
            An independent bookshop
          </p>
          <h1 className="text-[clamp(3.2rem,7vw,6.5rem)] font-black leading-[0.92] tracking-[-0.04em] text-chalk">
            Find your
            <span className="block translate-x-3 italic text-acid-yellow">next favorite</span>
            <span className="block text-transparent [-webkit-text-stroke:2px_var(--color-chalk)]">
              book
            </span>
          </h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-bone">
            Browse the catalog, save books to your wishlist, and order them in a few clicks.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/books" className="btn btn-primary btn-lg">
              Browse books
            </Link>
            {!user && (
              <Link
                to="/register"
                className="btn btn-ghost btn-lg border-chalk text-chalk hover:bg-chalk hover:text-ink"
              >
                Create account
              </Link>
            )}
          </div>
        </div>

        {/* Right: a tilted collage of real covers */}
        <div className="relative min-h-[380px] overflow-hidden border-t-[8px] border-acid-yellow lg:min-h-0 lg:border-l-[8px] lg:border-t-0">
          <div className="absolute inset-0 grid rotate-3 scale-110 grid-cols-3 gap-2 p-2 opacity-90">
            {Array.from({ length: 6 }, (_, i) => {
              const book = books[i];
              return (
                <div
                  key={book?.id ?? i}
                  className={`overflow-hidden border-[3px] border-chalk ${TILE_COLORS[i % 3]}`}
                >
                  {book?.cover_url && (
                    <img
                      src={book.cover_url}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="absolute bottom-10 left-6 z-10 -rotate-2 border-[5px] border-ink bg-acid-yellow px-6 py-4 shadow-hard-xl">
            <p className="font-mono text-[0.7rem] font-bold uppercase tracking-[0.15em]">
              Now on the shelf
            </p>
            <p className="font-display text-2xl font-black leading-tight">
              {data ? `${data.total} books` : "Fresh books"}
              <br />
              and counting
            </p>
          </div>
        </div>

        {/* Ticker */}
        <div className="absolute inset-x-0 bottom-0 overflow-hidden border-t-[3px] border-ink bg-hot-coral py-3 lg:col-span-2">
          <div className="ticker-track font-mono text-sm font-bold uppercase tracking-widest text-ink">
            {[...TICKER_WORDS, ...TICKER_WORDS, ...TICKER_WORDS, ...TICKER_WORDS].map((word, i) => (
              <span key={i}>{word} &#10022;</span>
            ))}
          </div>
        </div>
      </section>

      {/* New arrivals */}
      {books.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-4xl sm:text-5xl">
              New <span className="italic">arrivals</span>
            </h2>
            <Link
              to="/books"
              className="font-mono text-xs font-bold uppercase tracking-widest underline decoration-[3px] underline-offset-4 hover:bg-acid-yellow"
            >
              See all books
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {books.slice(0, 4).map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
