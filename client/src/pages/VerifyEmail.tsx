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
    content = <p className="font-mono text-sm font-bold text-hot-coral">This verification link is missing its token.</p>;
  } else if (isPending) {
    content = <p className="font-mono text-sm uppercase tracking-widest">Verifying your email...</p>;
  } else if (isError) {
    content = <p className="font-mono text-sm font-bold text-hot-coral">{getErrorMessage(error)}</p>;
  } else {
    content = (
      <>
        <p className="border-[3px] border-ink bg-neon-green px-3 py-2 font-mono text-sm font-bold">
          Your email is verified. You can log in now.
        </p>
        <Link to="/login" className="mt-6 inline-block font-bold text-electric-blue underline decoration-2 underline-offset-4 hover:bg-acid-yellow hover:text-ink">
          Go to log in
        </Link>
      </>
    );
  }

  return (
    <div className="brutal-card mx-auto max-w-md p-8 text-center shadow-hard-lg">
      <h1 className="mb-4 text-4xl">Email verification</h1>
      {content}
    </div>
  );
}
