import { api } from "./client";

export function getLibraryLocation(libraryId) {
  return api(`/libraries/${libraryId}/location`);
}

export function getLibraryServices(libraryId) {
  return api(`/libraries/${libraryId}/services`);
}