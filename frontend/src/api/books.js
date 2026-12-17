import { api } from "./client";

export function getAuthorGenre(bookId) {
  return api(`/books/${bookId}/author-genre`);
}