import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createLibrariesTable } from "../models/libraryModel.js";

import { createBooksTable } from "../models/bookModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createLibrariesTable();
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createBooksTable();
}