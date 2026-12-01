import { Locator, Page } from '@playwright/test';

export class SearchResultsPage {
    private readonly page: Page;

    // Locators
    private readonly resultsHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.resultsHeading = page.getByRole('heading', {
            name: 'Products meeting the search criteria',
            exact: true
        });
    }

    /**
     * Verifies the expected product appears in search results.
     * @param productName - Expected product name
     * @returns Promise<boolean> - true if the product is visible
     */
    async isProductVisible(productName: string): Promise<boolean> {
        return this.getProductLink(productName).isVisible();
    }

    /**
     * Opens a product from search results.
     * @param productName - Product name to open
     */
    async openProduct(productName: string): Promise<void> {
        await this.getProductLink(productName).click();
    }

    /**
     * Verifies the search results page is displayed.
     * @returns Promise<boolean> - true if the results page is displayed
     */
    async isSearchResultsPageExists(): Promise<boolean> {
        return this.resultsHeading.isVisible();
    }

    private getProductLink(productName: string): Locator {
        return this.page
            .getByRole('heading', { level: 4, name: productName, exact: true })
            .getByRole('link', { name: productName, exact: true });
    }
}
