import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createLibrariesTable } from "../models/libraryModel.js";

import { createBooksTable } from "../models/bookModel.js";
<<<<<<< HEAD
import { createInventoryTable } from "../models/inventoryModel.js";
=======
import { createDashboardTables } from "../models/dashboardModel.js";
>>>>>>> 2085ee28d4fe79e27727ea4afdd203d77d65ecf3

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createLibrariesTable();
  await createBooksTable();
<<<<<<< HEAD
  await createInventoryTable();
=======
  await createDashboardTables();
>>>>>>> 2085ee28d4fe79e27727ea4afdd203d77d65ecf3
}
