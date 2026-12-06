import { Locator, Page } from '@playwright/test';

export class AccountPage {
    private readonly page: Page;

    // Locators
    private readonly topNavigation: Locator;
    private readonly myAccountLink: Locator;
    private readonly logoutLink: Locator;
    private readonly continueLink: Locator;
    private readonly accountHeading: Locator;
    private readonly logoutHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.topNavigation = page.getByRole('navigation').first();
        this.myAccountLink = this.topNavigation.getByRole('link', { name: /My Account/ });
        this.logoutLink = this.topNavigation.getByRole('link', { name: 'Logout', exact: true });
        this.continueLink = page.getByRole('link', { name: 'Continue', exact: true });
        this.accountHeading = page.getByRole('heading', { level: 2, name: 'My Account', exact: true });
        this.logoutHeading = page.getByRole('heading', { name: 'Account Logout', exact: true });
    }

    /**
     * Verifies the authenticated account dashboard is displayed.
     * @returns Promise<boolean> - true if the account dashboard is displayed
     */
    async isDashboardPageExists(): Promise<boolean> {
        return this.accountHeading.isVisible();
    }

    /**
     * Logs out the current customer.
     */
    async logout(): Promise<void> {
        await this.myAccountLink.click();
        await this.logoutLink.click();
    }

    /**
     * Verifies the logout confirmation is displayed.
     * @returns Promise<boolean> - true if the logout confirmation is displayed
     */
    async isLogoutConfirmationPageExists(): Promise<boolean> {
        return this.logoutHeading.isVisible();
    }

    /**
     * Continues from the logout confirmation to the storefront.
     */
    async continueAfterLogout(): Promise<void> {
        await this.continueLink.click();
    }
}
