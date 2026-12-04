import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDeleteReview, useMyReview, useReviews, useSaveReview } from "../hooks/useReviews";
import { getErrorMessage } from "../lib/errors";
import ConfirmDialog from "./ConfirmDialog";
import Pagination from "./Pagination";
import { StarInput, Stars } from "./Stars";

interface Draft {
  rating: number;
  comment: string;
  anonymous: boolean;
}

function formatDate(value: string | null) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
}

// Same masking the server applies, used only for the live preview next to the checkbox.
function maskName(name: string) {
  const chars = [...name.trim()];
  if (chars.length <= 1) return "*";
  return "*".repeat(chars.length - 1) + chars[chars.length - 1];
}

export default function Reviews({ bookId }: { bookId: string }) {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useReviews(bookId, page);
  const { data: mine } = useMyReview(bookId, user?.id);
  const saveReview = useSaveReview(bookId);
  const deleteReview = useDeleteReview(bookId);

  // The form shows your saved review until you change something. Your edits live in `draft`.
  const [draft, setDraft] = useState<Draft | null>(null);
  const saved: Draft = mine
    ? { rating: mine.rating, comment: mine.comment ?? "", anonymous: mine.is_anonymous }
    : { rating: 0, comment: "", anonymous: false };
  const form = draft ?? saved;
  const update = (patch: Partial<Draft>) => setDraft({ ...form, ...patch });

  const [formError, setFormError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setJustSaved(false);
    if (form.rating === 0) {
      setFormError("Pick a star rating first.");
      return;
    }
    setFormError(null);
    saveReview.mutate(form, {
      onSuccess: () => {
        setDraft(null);
        setJustSaved(true);
        setPage(1);
      },
      onError: (err) => setFormError(getErrorMessage(err)),
    });
  }

  function startEditing() {
    setDraft(null);
    setJustSaved(false);
    setFormError(null);
    document.getElementById("review-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function confirmDelete() {
    deleteReview.mutate(undefined, {
      onSuccess: () => {
        setDraft(null);
        setJustSaved(false);
      },
      // Close the popup either way. If it failed, the error shows under the list.
      onSettled: () => setConfirmingDelete(false),
    });
  }

  return (
    <section className="border-t-[3px] border-ink pt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-4xl sm:text-5xl">Reviews</h2>
        {data && data.review_count > 0 && (
          <p className="flex items-center gap-2 font-mono text-sm">
            <span className="bg-acid-yellow px-1.5 font-bold">&#9733; {data.average_rating.toFixed(1)}</span>
            <span className="text-ink/60">
              {data.review_count} {data.review_count === 1 ? "review" : "reviews"}
            </span>
          </p>
        )}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        {/* The list */}
        <div>
          {isPending ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="brutal-card h-28 animate-pulse bg-bone" />
              ))}
            </div>
          ) : isError ? (
            <div className="brutal-card p-6 text-center">
              <p className="font-mono text-sm font-bold text-hot-coral">{getErrorMessage(error)}</p>
              <button onClick={() => refetch()} className="btn btn-coral btn-sm mt-4">
                Try again
              </button>
            </div>
          ) : data.reviews.length === 0 ? (
            <div className="brutal-card p-6">
              <p className="font-serif text-2xl">No reviews yet.</p>
              <p className="mt-1 text-ink/70">Be the first to share what you thought.</p>
            </div>
          ) : (
            <>
              <ul className={`space-y-4 transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
                {data.reviews.map((review) => {
                  const isMine = mine?.id === review.id;
                  return (
                    <li key={review.id} className="brutal-card p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Stars value={review.rating} />
                        <p className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-ink/60">
                          {isMine && (
                            <span className="bg-acid-yellow px-1.5 py-0.5 font-bold text-ink">You</span>
                          )}
                          <span>
                            {review.user_name ?? "Former reader"}
                            {review.created_at && <> &middot; {formatDate(review.created_at)}</>}
                          </span>
                        </p>
                      </div>
                      {review.comment && <p className="mt-3 whitespace-pre-line">{review.comment}</p>}
                      {isMine && (
                        <div className="mt-4 flex gap-3">
                          <button onClick={startEditing} className="btn btn-ghost btn-sm">
                            Edit
                          </button>
                          <button onClick={() => setConfirmingDelete(true)} className="btn btn-ghost btn-sm">
                            Delete
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              {deleteReview.isError && (
                <p className="form-error mt-3">{getErrorMessage(deleteReview.error)}</p>
              )}
              <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
            </>
          )}
        </div>

        {/* The form */}
        <div id="review-form" className="h-fit">
          {user ? (
            <form onSubmit={handleSubmit} className="brutal-card space-y-5 p-6">
              <h3 className="text-2xl">{mine ? "Update your review" : "Write a review"}</h3>
              <StarInput value={form.rating} onChange={(rating) => update({ rating })} />
              <div>
                <label htmlFor="review-comment" className="form-label">
                  Comment (optional)
                </label>
                <textarea
                  id="review-comment"
                  value={form.comment}
                  onChange={(e) => update({ comment: e.target.value })}
                  maxLength={2000}
                  rows={4}
                  className="form-input resize-y"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={form.anonymous}
                  onChange={(e) => update({ anonymous: e.target.checked })}
                  className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-ink"
                />
                <span className="text-sm">
                  <span className="font-bold">Post anonymously</span>
                  <span className="block font-mono text-xs text-ink/60">
                    {form.anonymous
                      ? `Others will see you as ${maskName(user.name)}`
                      : `Others will see ${user.name}`}
                  </span>
                </span>
              </label>

              {formError && (
                <p className="border-[3px] border-hot-coral bg-chalk px-3 py-2 font-mono text-sm font-bold text-hot-coral">
                  {formError}
                </p>
              )}
              {justSaved && (
                <p className="border-[3px] border-ink bg-neon-green px-3 py-2 font-mono text-sm font-bold">
                  Review saved. Thank you!
                </p>
              )}
              <button type="submit" disabled={saveReview.isPending} className="btn btn-primary btn-full">
                {saveReview.isPending ? "Saving..." : mine ? "Save review" : "Post review"}
              </button>
              <p className="font-mono text-[0.7rem] uppercase tracking-wider text-ink/50">
                One review per book. Posting again updates yours.
              </p>
            </form>
          ) : (
            <div className="brutal-card p-6">
              <h3 className="text-2xl">Write a review</h3>
              <p className="mt-2 text-ink/70">Log in to rate this book and share your thoughts.</p>
              <Link to="/login" className="btn btn-primary btn-sm mt-5">
                Log in
              </Link>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmingDelete}
        title="Delete your review?"
        message="This removes your rating and comment from the book. You can write a new one later."
        confirmLabel="Delete"
        pending={deleteReview.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmingDelete(false)}
      />
    </section>
  );
}
