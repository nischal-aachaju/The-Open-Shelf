import { api } from "./client";

export function getAuthorGenre(bookId) {
  return api(`/books/${bookId}/author-genre`);
}

export function getGenres() {
  return api("/books/genres");
}