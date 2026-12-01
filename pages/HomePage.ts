import { Locator, Page } from '@playwright/test';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly topNavigation: Locator;
    private readonly myAccountLink: Locator;
    private readonly searchField: Locator;
    private readonly shoppingCartLink: Locator;
    private readonly featuredHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.topNavigation = page.getByRole('navigation').first();
        this.myAccountLink = this.topNavigation.getByRole('link', { name: /My Account/ });
        this.searchField = page.getByRole('textbox', { name: 'Search', exact: true });
        this.shoppingCartLink = this.topNavigation.getByRole('link', { name: /Shopping Cart/ });
        this.featuredHeading = page.getByRole('heading', { name: 'Featured', exact: true });
    }

    /**
     * Verifies the store homepage is displayed.
     * @returns Promise<boolean> - true if the homepage is displayed
     */
    async isHomePageExists(): Promise<boolean> {
        return this.featuredHeading.isVisible();
    }

    /**
     * Opens the customer registration page.
     */
    async openRegistration(): Promise<void> {
        await this.myAccountLink.click();
        await this.topNavigation.getByRole('link', { name: 'Register', exact: true }).click();
    }

    /**
     * Opens the customer login page.
     */
    async openLogin(): Promise<void> {
        await this.myAccountLink.click();
        await this.topNavigation.getByRole('link', { name: 'Login', exact: true }).click();
    }

    /**
     * Searches the product catalog.
     * @param productName - Product name to search for
     */
    async searchProduct(productName: string): Promise<void> {
        await this.searchField.fill(productName);
        await Promise.all([
            this.page.waitForURL(/route=product\/search/),
            this.searchField.press('Enter')
        ]);
    }

    /**
     * Opens the shopping cart.
     */
    async openShoppingCart(): Promise<void> {
        await this.shoppingCartLink.click();
    }
}
