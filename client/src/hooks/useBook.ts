import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Book } from "../lib/types";

// Loads one book by its id (GET /api/books/:id).
export function useBook(id: string | undefined) {
  return useQuery({
    queryKey: ["book", id],
    queryFn: async () => (await api.get<Book>(`/books/${id}`)).data,
    enabled: !!id,
    // A wrong id (404) won't fix itself, so don't retry it three times.
    retry: (failureCount, error) => {
      const status = (error as { response?: { status?: number } }).response?.status;
      return status !== 404 && status !== 400 && failureCount < 2;
    },
  });
}
