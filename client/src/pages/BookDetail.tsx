import { useParams } from "react-router-dom";

export default function BookDetail() {
  const { id } = useParams();

  return (
    <div>
      <h1 className="text-2xl font-bold">Book details</h1>
      <p className="mt-2 text-stone-600">
        Book id from the URL: <code className="rounded bg-stone-200 px-1">{id}</code>
      </p>
    </div>
  );
}
