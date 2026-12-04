import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export interface WishlistItem {
  id: string;
  added_at: string | null;
  book: {
    id: string;
    title: string;
    author: string;
    cover_url: string | null;
    price: number;
    stock: number;
    average_rating: number;
  };
}

// GET /api/wishlist. Only runs when someone is logged in.
export function useWishlist(enabled: boolean) {
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => (await api.get<WishlistItem[]>("/wishlist")).data,
    enabled,
  });
}

// Adds or removes a book. Both endpoints answer with the full updated wishlist,
// so we put that straight into the cache and every heart on the page updates.
export function useToggleWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ bookId, saved }: { bookId: string; saved: boolean }) =>
      saved
        ? (await api.delete<WishlistItem[]>(`/wishlist/${bookId}`)).data
        : (await api.post<WishlistItem[]>("/wishlist", { book_id: bookId })).data,
    onSuccess: (items) => queryClient.setQueryData(["wishlist"], items),
  });
}
