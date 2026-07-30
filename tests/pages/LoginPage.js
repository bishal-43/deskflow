/**
 * LoginPage — Page Object Model
 *
 * Covers src/pages/auth/Login/Login.jsx
 * All selectors derived directly from the source component.
 */
export class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // ── Form fields ───────────────────────────────────────────────────
    // Use getByLabel so tests stay robust to id changes as long as labels match
    this.emailInput = page.getByLabel("Email Address");
    this.passwordInput = page.getByLabel("Password");

    // ── Submit button ─────────────────────────────────────────────────
    this.submitButton = page.getByRole("button", { name: "Sign In" });

    // ── Error states ──────────────────────────────────────────────────
    // .login-page__error-banner has role="alert" — use that for reliability
    this.errorBanner = page.getByRole("alert");
    // Per-field inline errors rendered by the Input component
    this.emailError = page.locator("#login-email ~ .input__error, #login-email + * .input__error");
    this.passwordError = page.locator("#login-password ~ .input__error, #login-password + * .input__error");

    // ── Loading state ─────────────────────────────────────────────────
    // Button text changes to "Signing in..." while request is in-flight
    this.signingInButton = page.getByRole("button", { name: "Signing in..." });

    // ── Page heading ──────────────────────────────────────────────────
    this.title = page.locator(".login-page__title");
    this.subtitle = page.locator(".login-page__subtitle");
  }

  /** Navigate to the login page. */
  async goto() {
    await this.page.goto("/login");
  }

  /**
   * Fill and submit the login form.
   * Does NOT wait for navigation — callers assert the outcome themselves.
   *
   * @param {string} email
   * @param {string} password
   */
  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  /**
   * Fill and submit, then wait until the logout button is visible,
   * confirming a successful authenticated session.
   *
   * @param {string} email
   * @param {string} password
   */
  async loginAndWaitForDashboard(email, password) {
    await this.login(email, password);
    await this.page.waitForSelector(".header__logout-btn", { state: "visible" });
  }

  /** Assert the login page is currently visible. */
  async assertVisible() {
    await this.page.waitForURL("**/login");
    await this.title.waitFor({ state: "visible" });
  }
}
