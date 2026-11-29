import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { BooksResponse, Genre } from "../lib/types";

export interface BookQuery {
  search?: string;
  genre?: string; // genre slug
  sort: string;
  order: "asc" | "desc";
  page: number;
  limit: number;
}

// Loads one page of books. The query key includes every filter, so changing a filter
// automatically fetches the right data, and going back to an old filter is instant (cached).
export function useBooks(query: BookQuery) {
  return useQuery({
    queryKey: ["books", query],
    queryFn: async () => (await api.get<BooksResponse>("/books", { params: query })).data,
    // Keep showing the previous page while the next one loads, instead of flashing empty.
    placeholderData: keepPreviousData,
  });
}

export function useGenres() {
  return useQuery({
    queryKey: ["genres"],
    queryFn: async () => (await api.get<Genre[]>("/genres")).data,
    staleTime: 5 * 60 * 1000, // genres rarely change, so reuse them for 5 minutes
  });
}
