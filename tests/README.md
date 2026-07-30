# Playwright E2E Testing Suite (DeskFlow Frontend)

This folder contains the end-to-end testing suite for the DeskFlow Frontend built using [Playwright](https://playwright.dev/).

---

## 📂 Folder Structure

```text
tests/
├── e2e/                     # Test spec files
│   ├── auth/                # Authentication tests (Login, Logout)
│   ├── navigation/          # Route protection and role-based redirect tests
│   ├── tickets/             # Ticket dashboard and interaction flow tests
│   ├── admin/               # Admin SLA and Teams config tests
│   └── ai/                  # AI assist panel integration tests
├── fixtures/                # Mock and static testing data
│   └── mockData.js
├── pages/                   # Page Object Models (POM) for clean page logic
│   ├── LoginPage.js
│   └── DashboardPage.js
└── utils/                   # Reusable E2E utility helpers
    ├── authHelper.js        # Log in UI flows and context state saving
    └── testData.js          # Random data generators for testing isolation
```

---

## 🧪 Naming Conventions

* **Test Spec Files:** Must use the `.spec.js` extension (e.g. `login.spec.js`) under the `tests/e2e/` subdirectory.
* **Page Objects:** Should capitalize the name and suffix with `Page` (e.g. `LoginPage.js`).
* **Utility Helpers:** Use camelCase naming (e.g. `authHelper.js`).

---

## 🚀 How to Run Tests Locally

First, ensure your local development server is running on `http://localhost:5173`.

### 1. Run all tests (Headless mode)
```bash
npx playwright test
```

### 2. Run tests with UI Mode (Interactive GUI)
```bash
npx playwright test --ui
```

### 3. Run a specific test file
```bash
npx playwright test tests/e2e/auth/login.spec.js
```

### 4. Run tests on a specific browser (e.g. Chrome)
```bash
npx playwright test --project=chromium
```

### 5. Debug tests line-by-line
```bash
npx playwright test --debug
```

---

## 🛠️ How to Add New Tests

1. **Identify the Scope:** Decide which subfolder in `tests/e2e/` is appropriate for your test scenarios.
2. **Reuse Page Objects:** Import existing page objects from `tests/pages/` to locate elements. Avoid writing raw page element selectors inside `.spec.js` files.
3. **Write the Test:**
   ```javascript
   import { test, expect } from '@playwright/test';
   import { LoginPage } from '../../pages/LoginPage.js';
   import { USERS } from '../../fixtures/mockData.js';

   test('Test description', async ({ page }) => {
     const loginPage = new LoginPage(page);
     await loginPage.goto();
     await loginPage.login(USERS.employee.email, USERS.employee.password);
     // Assertions here
   });
   ```

---

## 💡 Best Practices

* **Use Locators over Selectors:** Prefer user-facing locators like `page.getByRole()`, `page.getByLabel()`, or custom IDs (like `#login-email`) over brittle CSS classes or XPath coordinates.
* **Maintain Test Isolation:** Generate unique mock data (using `testData.js`) for ticket titles or team names so parallel tests don't modify the same entity records in backend databases.
* **Keep Assertions Web-First:** Use Playwright's `expect(locator).toBeVisible()` or `expect(locator).toHaveText()` which have built-in retry-and-wait polling.

---

## 🔄 How CI Executes Tests (GitHub Actions)

In your GitHub Actions pipeline, E2E tests are ran against a built staging/prod image or inside a temporary local test container:

1. **Service Provisioning:** Spin up PostgreSQL backend + FastAPI ML container.
2. **Frontend Host:** Spin up Vite dev server or host build bundle locally.
3. **Playwright Setup:** Cache Playwright browser binaries and install browser dependencies.
4. **Execution Command:**
   ```bash
   npx playwright install --with-deps chromium
   PLAYWRIGHT_TEST_BASE_URL=http://localhost:5173 npx playwright test
   ```
5. **Artifact Capture:** HTML test report, screenshots, and logs on failures are saved as workflow run artifacts.
