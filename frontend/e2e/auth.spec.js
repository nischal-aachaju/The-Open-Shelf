import { expect, test } from "@playwright/test";

const TEST_PASSWORD = "ShelfTestPass123";
const READER = {
  id: 101,
  name: "Mock Reader",
  email: "mock-reader@example.test",
  role: "reader",
};

async function mockAuth(page, { initialUser = null, loginFails = false } = {}) {
  let currentUser = initialUser;
  let registrationPayload;
  let registrationRequests = 0;
  let meRequests = 0;

  await page.route("**/api/auth/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    const method = route.request().method();

    if (path.endsWith("/auth/me") && method === "GET") {
      meRequests += 1;
      if (!currentUser) {
        await route.fulfill({
          status: 401,
          contentType: "application/json",
          body: JSON.stringify({ message: "Not logged in" }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ user: currentUser }),
      });
      return;
    }

    if (path.endsWith("/auth/login") && method === "POST") {
      if (loginFails) {
        await route.fulfill({
          status: 401,
          contentType: "application/json",
          body: JSON.stringify({ message: "Invalid email or password" }),
        });
        return;
      }
      currentUser = READER;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ message: "Logged in successfully", user: READER }),
      });
      return;
    }

    if (path.endsWith("/auth/register") && method === "POST") {
      registrationRequests += 1;
      registrationPayload = route.request().postDataJSON();
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          message: "Registered successfully",
          user: {
            id: 202,
            name: registrationPayload.name,
            email: registrationPayload.email,
            role: "reader",
            status: "active",
          },
        }),
      });
      return;
    }

    if (path.endsWith("/auth/logout") && method === "POST") {
      currentUser = null;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ message: "Logged out successfully" }),
      });
      return;
    }

    await route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ message: "Unexpected mocked API request" }),
    });
  });

  return {
    get meRequests() {
      return meRequests;
    },
    get registrationPayload() {
      return registrationPayload;
    },
    get registrationRequests() {
      return registrationRequests;
    },
  };
}

test("reader login succeeds and opens the dashboard", async ({ page }) => {
  await mockAuth(page);
  await page.goto("/login");
  await page.getByLabel("Email address").fill(READER.email);
  await page.getByLabel("Password", { exact: true }).fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator("div.bg-white.w-full.h-400")).toBeAttached();
});

test("login failure displays the API error", async ({ page }) => {
  await mockAuth(page, { loginFails: true });
  await page.goto("/login");
  await page.getByLabel("Email address").fill(READER.email);
  await page.getByLabel("Password", { exact: true }).fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();

  await expect(page.getByRole("alert")).toHaveText("Invalid email or password");
  await expect(page).toHaveURL(/\/login$/);
});

test("reader registration submits valid input", async ({ page }) => {
  const mocks = await mockAuth(page);
  await page.goto("/register");
  await page.getByLabel("Name", { exact: true }).fill("New Test Reader");
  await page.getByLabel("Email address").fill("new-reader@example.test");
  await page.getByLabel("Password", { exact: true }).fill(TEST_PASSWORD);
  await page.getByLabel("Confirm password", { exact: true }).fill(TEST_PASSWORD);
  await page.getByLabel("I accept the terms and conditions.").check();
  await page.getByRole("button", { name: "Create reader account" }).click();

  await expect(page.getByRole("heading", { name: "Registration successful" })).toBeVisible();
  expect(mocks.registrationRequests).toBe(1);
  expect(mocks.registrationPayload).toMatchObject({
    accountType: "reader",
    name: "New Test Reader",
    email: "new-reader@example.test",
    agreedToTerms: true,
  });
});

test("registration validation rejects invalid input before calling the API", async ({ page }) => {
  const mocks = await mockAuth(page);
  await page.goto("/register");
  await page.getByRole("button", { name: "Create reader account" }).click();

  await expect(page.getByText("Name must be at least 2 characters")).toBeVisible();
  await expect(page.getByText("Email is required")).toBeVisible();
  await expect(page.getByText("Password is required")).toBeVisible();
  await expect(page.getByText("Please confirm your password")).toBeVisible();
  await expect(page.getByText("You must accept the terms to continue")).toBeVisible();
  expect(mocks.registrationRequests).toBe(0);
});

for (const role of ["reader", "library_admin", "system_admin"]) {
  test(`${role} can access the dashboard`, async ({ page }) => {
    await mockAuth(page, {
      initialUser: { id: 303, name: `Mock ${role}`, email: `${role}@example.test`, role },
    });
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.locator("div.bg-white.w-full.h-400")).toBeAttached();
  });
}

for (const user of [
  { id: 404, name: "Missing Role", email: "missing-role@example.test" },
  { id: 405, name: "Invalid Role", email: "invalid-role@example.test", role: "owner" },
]) {
  test(`${user.name} is denied dashboard access`, async ({ page }) => {
    await mockAuth(page, { initialUser: user });
    await page.goto("/dashboard");

    await expect(page).toHaveURL("http://127.0.0.1:5174/");
    await expect(page.locator("div.bg-white.w-full.h-400")).toHaveCount(0);
  });
}

test("unauthenticated users requesting dashboard are redirected to login", async ({ page }) => {
  await mockAuth(page);
  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
});

test("logout clears authenticated UI and redirects home", async ({ page }) => {
  await mockAuth(page, { initialUser: READER });
  await page.goto("/");
  await expect(page.getByText(READER.name)).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();

  await expect(page).toHaveURL("http://127.0.0.1:5174/");
  await expect(page.getByRole("button", { name: "Log out" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
});

test("reloading restores the mocked authenticated session through /auth/me", async ({ page }) => {
  const mocks = await mockAuth(page);
  await page.goto("/login");
  await page.getByLabel("Email address").fill(READER.email);
  await page.getByLabel("Password", { exact: true }).fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator("div.bg-white.w-full.h-400")).toBeAttached();

  await page.reload();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator("div.bg-white.w-full.h-400")).toBeAttached();
  expect(mocks.meRequests).toBeGreaterThanOrEqual(2);
});
