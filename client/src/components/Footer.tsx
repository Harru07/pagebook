import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t-[5px] border-acid-yellow bg-ink text-bone">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-3xl font-black text-acid-yellow">
            Leaf<span className="italic text-chalk">&amp;Ink</span>
          </p>
          <p className="mt-2 max-w-xs text-sm text-bone/80">
            A small bookshop with a loud personality.
          </p>
        </div>
        <div className="flex gap-6 font-mono text-xs font-bold uppercase tracking-widest">
          <Link to="/books" className="hover:text-acid-yellow">
            Books
          </Link>
          <Link to="/cart" className="hover:text-acid-yellow">
            Cart
          </Link>
          <Link to="/login" className="hover:text-acid-yellow">
            Log in
          </Link>
        </div>
      </div>
      <div className="border-t-2 border-bone/20 py-4 text-center font-mono text-[0.7rem] uppercase tracking-widest text-bone/60">
        &copy; {new Date().getFullYear()} Leaf&amp;Ink. A portfolio project.
      </div>
    </footer>
  );
}
