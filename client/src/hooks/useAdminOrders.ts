import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Order, OrderSummary } from "./useOrders";

// The order lifecycle, in the order an order moves through it.
export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

export interface AdminOrderSummary extends OrderSummary {
  customer_name: string | null;
  customer_email: string | null;
}

export interface AdminOrdersResponse {
  orders: AdminOrderSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminOrderLine {
  id: number;
  book_id: string | null;
  title: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface AdminOrderDetail extends Order {
  customer_name: string | null;
  customer_email: string | null;
  // The statuses this order is allowed to move to next (decided by the server).
  allowed_next: string[];
  items: AdminOrderLine[];
}

// GET /api/admin/orders?status=&page=
export function useAdminOrders(status: string | undefined, page: number) {
  return useQuery({
    queryKey: ["admin", "orders", status ?? "all", page],
    queryFn: async () =>
      (await api.get<AdminOrdersResponse>("/admin/orders", { params: { status, page, limit: 15 } })).data,
    placeholderData: keepPreviousData,
  });
}

// GET /api/admin/orders/:id
export function useAdminOrder(id: string | undefined) {
  return useQuery({
    queryKey: ["admin", "order", id],
    queryFn: async () => (await api.get<AdminOrderDetail>(`/admin/orders/${id}`)).data,
    enabled: !!id,
    retry: (failureCount, error) => {
      const status = (error as { response?: { status?: number } }).response?.status;
      return status !== 404 && failureCount < 2;
    },
  });
}

// PUT /api/admin/orders/:id/status. The server only allows valid moves.
export function useUpdateOrderStatus(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (status: string) =>
      (await api.put(`/admin/orders/${orderId}/status`, { status })).data,
    // A status change also affects the customer's own order pages, and cancelling restores stock.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin"] }),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["order"] }),
        queryClient.invalidateQueries({ queryKey: ["books"] }),
        queryClient.invalidateQueries({ queryKey: ["book"] }),
      ]),
  });
}
