import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section className="py-16 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
        Find your next favorite book
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-stone-600">
        Browse the catalog, save books to your wishlist, and order them in a few clicks.
      </p>
      <Link
        to="/books"
        className="mt-8 inline-block rounded-lg bg-emerald-700 px-6 py-3 font-medium text-white transition-colors hover:bg-emerald-800"
      >
        Browse books
      </Link>
    </section>
  );
}
