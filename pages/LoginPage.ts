import { Locator, Page } from '@playwright/test';

export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly emailField: Locator;
    private readonly passwordField: Locator;
    private readonly loginButton: Locator;
    private readonly loginHeading: Locator;
    private readonly invalidCredentialsWarning: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.emailField = page.getByRole('textbox', { name: 'E-Mail Address' });
        this.passwordField = page.getByRole('textbox', { name: 'Password', exact: true });
        this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
        this.loginHeading = page.getByRole('heading', { name: 'Returning Customer', exact: true });
        this.invalidCredentialsWarning = page.getByText(
            'Warning: No match for E-Mail Address and/or Password.',
            { exact: true }
        );
    }

    /**
     * Verifies the login form is displayed.
     * @returns Promise<boolean> - true if the login form is displayed
     */
    async isLoginPageExists(): Promise<boolean> {
        return this.loginHeading.isVisible();
    }

    /**
     * Authenticates a customer with valid credentials.
     * @param email - Customer email address
     * @param password - Customer password
     */
    async login(email: string, password: string): Promise<void> {
        await this.submitLogin(email, password);
        await this.page.waitForURL(/route=account\/account/);
    }

    /**
     * Submits login credentials without waiting for successful authentication.
     * @param email - Customer email address
     * @param password - Customer password
     */
    async submitLogin(email: string, password: string): Promise<void> {
        await this.emailField.fill(email);
        await this.passwordField.fill(password);
        await this.loginButton.click();
    }

    /**
     * Verifies the invalid-credentials warning is displayed.
     * @returns Promise<boolean> - true if the warning is displayed
     */
    async isInvalidCredentialsWarningVisible(): Promise<boolean> {
        return this.invalidCredentialsWarning.isVisible();
    }
}
