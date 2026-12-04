import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export interface Review {
  id: string;
  book_id: string;
  rating: number;
  comment: string | null;
  created_at: string | null;
  is_anonymous: boolean;
  // For anonymous reviews the server already masks this, for example "*******e".
  user_name: string | null;
}

export interface ReviewsResponse {
  reviews: Review[];
  average_rating: number;
  review_count: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const PAGE_SIZE = 5;

// GET /api/books/:id/reviews (public)
export function useReviews(bookId: string, page: number) {
  return useQuery({
    queryKey: ["reviews", bookId, page],
    queryFn: async () =>
      (await api.get<ReviewsResponse>(`/books/${bookId}/reviews`, { params: { page, limit: PAGE_SIZE } }))
        .data,
    placeholderData: keepPreviousData,
  });
}

// GET /api/books/:id/reviews/mine. Your own review (real name), or null if you have none.
export function useMyReview(bookId: string, userId: string | undefined) {
  return useQuery({
    queryKey: ["myReview", bookId, userId],
    queryFn: async () => (await api.get<Review | null>(`/books/${bookId}/reviews/mine`)).data,
    enabled: !!userId,
  });
}

// After a review changes, the list, your own review and the book's average rating are out of date.
// Returning the promise makes the mutation wait until the fresh data has arrived.
function useRefreshAfterChange(bookId: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["reviews", bookId] }),
      queryClient.invalidateQueries({ queryKey: ["myReview", bookId] }),
      queryClient.invalidateQueries({ queryKey: ["book", bookId] }),
      queryClient.invalidateQueries({ queryKey: ["books"] }),
    ]);
}

// POST /api/books/:id/reviews. Posting again updates your existing review.
export function useSaveReview(bookId: string) {
  const refresh = useRefreshAfterChange(bookId);
  return useMutation({
    mutationFn: async (input: { rating: number; comment: string; anonymous: boolean }) =>
      (await api.post(`/books/${bookId}/reviews`, input)).data,
    onSuccess: refresh,
  });
}

// DELETE /api/books/:id/reviews (deletes your own review)
export function useDeleteReview(bookId: string) {
  const refresh = useRefreshAfterChange(bookId);
  return useMutation({
    mutationFn: async () => (await api.delete(`/books/${bookId}/reviews`)).data,
    onSuccess: refresh,
  });
}
