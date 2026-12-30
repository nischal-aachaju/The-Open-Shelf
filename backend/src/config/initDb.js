import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createLibrariesTable } from "../models/libraryModel.js";

import { createBooksTable } from "../models/bookModel.js";
import { createInventoryTable } from "../models/inventoryModel.js";
import { createDashboardTables } from "../models/dashboardModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createLibrariesTable();
  await createBooksTable();
  await createInventoryTable();
  await createDashboardTables();
}
