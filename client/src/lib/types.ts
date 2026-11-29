// The shapes of the data our API sends back.

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string | null;
  genre_id: number | null;
  price: number;
  original_price: number | null;
  stock: number | null;
  description: string | null;
  cover_url: string | null;
  publisher: string | null;
  published_year: number | null;
  pages: number | null;
  language: string | null;
  featured: boolean | null;
  bestseller: boolean | null;
  new_arrival: boolean | null;
  average_rating: number;
  review_count: number | null;
  genre_name: string | null;
  genre_slug: string | null;
  genre_color: string | null;
}

export interface BooksResponse {
  books: Book[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Genre {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  book_count: number;
}
