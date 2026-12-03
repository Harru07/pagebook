import { useParams } from "react-router-dom";

export default function BookDetail() {
  const { id } = useParams();

  return (
    <div>
      <h1 className="text-5xl sm:text-6xl">Book details</h1>
      <p className="mt-4 font-mono text-sm">
        Book id from the URL: <code className="bg-acid-yellow px-1 font-bold">{id}</code>
      </p>
    </div>
  );
}
