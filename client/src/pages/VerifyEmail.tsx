import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { getErrorMessage } from "../lib/errors";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token");

  // useQuery runs the request once, even though React StrictMode mounts the page twice in
  // development. (A plain useEffect would call the API twice, and the second call would fail
  // because the token is already used.)
  const { isPending, isError, error } = useQuery({
    queryKey: ["verify-email", token],
    queryFn: async () => (await api.get("/auth/verify-email", { params: { token } })).data,
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
  });

  let content;
  if (!token) {
    content = <p className="text-red-700">This verification link is missing its token.</p>;
  } else if (isPending) {
    content = <p className="text-stone-600">Verifying your email...</p>;
  } else if (isError) {
    content = <p className="text-red-700">{getErrorMessage(error)}</p>;
  } else {
    content = (
      <>
        <p className="text-emerald-700">Your email is verified. You can log in now.</p>
        <Link to="/login" className="mt-6 inline-block font-medium text-emerald-700 underline">
          Go to log in
        </Link>
      </>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-xl bg-white p-8 text-center shadow">
      <h1 className="mb-3 text-2xl font-bold text-stone-900">Email verification</h1>
      {content}
    </div>
  );
}
