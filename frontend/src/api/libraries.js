import { api } from "./client";

export function getLibraryLocation(libraryId) {
  return api(`/libraries/${libraryId}/location`);
}