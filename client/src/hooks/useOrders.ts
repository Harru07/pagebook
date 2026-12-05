import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useAuth } from "./useAuth";
import type { CartResponse } from "./useCart";

export interface ShippingAddress {
  full_name: string;
  phone: string;
  address_line: string;
  city: string;
  province: string;
  postal_code: string;
}

export interface Order {
  id: string;
  user_id: string | null;
  status: string | null;
  total_price: number;
  shipping_address: ShippingAddress | null;
  payment_method: string | null;
  payment_status: string | null;
  notes: string | null;
  created_at: string | null;
  updated_at: string | null;
}

// One row in the order history (GET /api/orders).
export interface OrderSummary extends Order {
  item_count: number;
}

export interface OrderLine {
  id: number;
  book_id: string | null;
  title: string | null;
  author: string | null;
  cover_url: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
}

// One order with its items (GET /api/orders/:id).
export interface OrderDetail extends Order {
  items: OrderLine[];
}

// GET /api/orders: the logged-in user's orders, newest first.
export function useOrders() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["orders", user?.id],
    queryFn: async () => (await api.get<OrderSummary[]>("/orders")).data,
    enabled: !!user,
  });
}

// GET /api/orders/:id
export function useOrder(id: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["order", user?.id, id],
    queryFn: async () => (await api.get<OrderDetail>(`/orders/${id}`)).data,
    enabled: !!user && !!id,
    // A wrong id (404) won't fix itself, so don't retry it.
    retry: (failureCount, error) => {
      const status = (error as { response?: { status?: number } }).response?.status;
      return status !== 404 && failureCount < 2;
    },
  });
}

// Placing or cancelling an order changes stock, so book data must be reloaded too.
function refreshBooks(queryClient: ReturnType<typeof useQueryClient>) {
  return [
    queryClient.invalidateQueries({ queryKey: ["books"] }),
    queryClient.invalidateQueries({ queryKey: ["book"] }),
  ];
}

// POST /api/orders: turns the cart into an order (cash on delivery).
export function usePlaceOrder() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { shipping_address: ShippingAddress; notes: string }) =>
      (await api.post<Order>("/orders", input)).data,
    onSuccess: () => {
      // The server emptied the cart, so show it as empty right away.
      const emptyCart: CartResponse = { items: [], subtotal: 0, item_count: 0 };
      queryClient.setQueryData(["cart", user?.id], emptyCart);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        ...refreshBooks(queryClient),
      ]);
    },
  });
}

// PUT /api/orders/:id/cancel: only works while the order is still pending.
export function useCancelOrder(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => (await api.put(`/orders/${orderId}/cancel`)).data,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["order"] }),
        ...refreshBooks(queryClient),
      ]),
  });
}
