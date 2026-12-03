import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-[8rem] leading-none sm:text-[10rem]">404</h1>
      <p className="mt-2 font-serif text-2xl">That page doesn't exist.</p>
      <Link to="/" className="btn btn-primary mt-8">
        Back to home
      </Link>
    </div>
  );
}
