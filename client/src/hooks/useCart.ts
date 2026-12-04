import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useAuth } from "./useAuth";

export interface CartLine {
  id: string;
  book_id: string;
  quantity: number;
  title: string;
  author: string;
  cover_url: string | null;
  price: number;
  stock: number;
  line_total: number;
}

export interface CartResponse {
  items: CartLine[];
  subtotal: number;
  item_count: number;
}

// The cart is cached per user, so logging in as someone else never shows the old cart.
function useCartKey() {
  const { user } = useAuth();
  return ["cart", user?.id] as const;
}

// GET /api/cart. Only runs when someone is logged in.
export function useCart() {
  const { user } = useAuth();
  const key = useCartKey();
  return useQuery({
    queryKey: key,
    queryFn: async () => (await api.get<CartResponse>("/cart")).data,
    enabled: !!user,
  });
}

// Every cart endpoint answers with the full updated cart, so we put it straight
// into the cache and the navbar badge, the cart page and the buttons all update.
function useCartMutation<TInput>(request: (input: TInput) => Promise<{ data: CartResponse }>) {
  const queryClient = useQueryClient();
  const key = useCartKey();
  return useMutation({
    mutationFn: async (input: TInput) => (await request(input)).data,
    onSuccess: (cart) => queryClient.setQueryData(key, cart),
  });
}

// POST /api/cart: adds a book, or increases its quantity if it is already in the cart.
export function useAddToCart() {
  return useCartMutation(({ bookId, quantity = 1 }: { bookId: string; quantity?: number }) =>
    api.post<CartResponse>("/cart", { book_id: bookId, quantity }),
  );
}

// PUT /api/cart/:bookId: sets the quantity exactly.
export function useUpdateCartItem() {
  return useCartMutation(({ bookId, quantity }: { bookId: string; quantity: number }) =>
    api.put<CartResponse>(`/cart/${bookId}`, { quantity }),
  );
}

// DELETE /api/cart/:bookId: removes one book.
export function useRemoveCartItem() {
  return useCartMutation(({ bookId }: { bookId: string }) =>
    api.delete<CartResponse>(`/cart/${bookId}`),
  );
}

// DELETE /api/cart: empties the cart.
export function useClearCart() {
  return useCartMutation((_: void) => api.delete<CartResponse>("/cart"));
}
