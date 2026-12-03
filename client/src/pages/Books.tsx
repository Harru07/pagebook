import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import BookCard, { BookCardSkeleton } from "../components/BookCard";
import Pagination from "../components/Pagination";
import { useBooks, useGenres } from "../hooks/useCatalog";
import { getErrorMessage } from "../lib/errors";

const SORT_OPTIONS: Record<string, { label: string; sort: string; order: "asc" | "desc" }> = {
  newest: { label: "Newest", sort: "created_at", order: "desc" },
  price_asc: { label: "Price: low to high", sort: "price", order: "asc" },
  price_desc: { label: "Price: high to low", sort: "price", order: "desc" },
  rating: { label: "Top rated", sort: "average_rating", order: "desc" },
  title: { label: "Title: A to Z", sort: "title", order: "asc" },
};

const pillClass = (active: boolean) =>
  `border-[3px] border-ink px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider transition ${
    active
      ? "bg-acid-yellow shadow-hard-sm"
      : "bg-chalk hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-bone hover:shadow-hard-sm"
  }`;

export default function Books() {
  // The filters live in the URL (?genre=fantasy&sort=rating&page=2), so a filtered
  // page can be bookmarked, shared, and the browser's Back button works.
  const [params, setParams] = useSearchParams();
  const search = params.get("search") ?? "";
  const genre = params.get("genre") ?? "";
  const sortKey = params.get("sort") ?? "newest";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const sortOption = SORT_OPTIONS[sortKey] ?? SORT_OPTIONS.newest;

  // The search box keeps its own text so typing feels instant, but the URL (and the
  // API request) only updates after you pause typing for a moment.
  const [searchText, setSearchText] = useState(search);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(searchTimer.current), []);

  const { data, isPending, isError, error, isFetching, refetch } = useBooks({
    search: search || undefined,
    genre: genre || undefined,
    sort: sortOption.sort,
    order: sortOption.order,
    page,
    limit: 12,
  });
  const { data: genres } = useGenres();

  function updateParams(changes: Record<string, string>, replace = false) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace },
    );
  }

  function handleSearchChange(value: string) {
    setSearchText(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => updateParams({ search: value.trim(), page: "" }, true), 400);
  }

  function clearFilters() {
    clearTimeout(searchTimer.current);
    setSearchText("");
    setParams({});
  }

  function goToPage(next: number) {
    updateParams({ page: next > 1 ? String(next) : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const hasFilters = !!(search || genre || sortKey !== "newest");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-5xl sm:text-6xl">Books</h1>
        {data && (
          <p className="border-[3px] border-ink bg-acid-yellow px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider shadow-hard-sm">
            {data.total} {data.total === 1 ? "book" : "books"}
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={searchText}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search by title or author"
          aria-label="Search books"
          className="form-input"
        />
        <select
          value={sortKey in SORT_OPTIONS ? sortKey : "newest"}
          onChange={(e) =>
            updateParams({ sort: e.target.value === "newest" ? "" : e.target.value, page: "" })
          }
          aria-label="Sort books"
          className="form-input sm:w-60"
        >
          {Object.entries(SORT_OPTIONS).map(([key, option]) => (
            <option key={key} value={key}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button className={pillClass(!genre)} onClick={() => updateParams({ genre: "", page: "" })}>
          All
        </button>
        {genres?.map((g) => (
          <button
            key={g.id}
            className={pillClass(genre === g.slug)}
            onClick={() => updateParams({ genre: g.slug, page: "" })}
          >
            {g.name}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {isPending ? (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <BookCardSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className="brutal-card p-8 text-center">
            <p className="font-mono text-sm font-bold text-hot-coral">{getErrorMessage(error)}</p>
            <button onClick={() => refetch()} className="btn btn-coral btn-sm mt-5">
              Try again
            </button>
          </div>
        ) : data.books.length === 0 ? (
          <div className="brutal-card p-8 text-center">
            <p className="font-serif text-2xl">No books match your search.</p>
            {hasFilters && (
              <button onClick={clearFilters} className="btn btn-primary btn-sm mt-5">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div
              className={`grid grid-cols-2 gap-4 transition-opacity sm:grid-cols-3 lg:grid-cols-4 ${
                isFetching ? "opacity-60" : ""
              }`}
            >
              {data.books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
            <Pagination page={data.page} totalPages={data.totalPages} onChange={goToPage} />
          </>
        )}
      </div>
    </div>
  );
}
