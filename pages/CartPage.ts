import { Locator, Page } from '@playwright/test';

export class CartPage {
    private readonly page: Page;

    // Locators
    private readonly cartHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.cartHeading = page.getByRole('heading', { name: /Shopping Cart/ });
    }

    /**
     * Verifies the shopping cart page is displayed.
     * @returns Promise<boolean> - true if the cart page is displayed
     */
    async isCartPageExists(): Promise<boolean> {
        await this.cartHeading.waitFor({ state: 'visible' });
        return this.cartHeading.isVisible();
    }

    /**
     * Verifies the requested product is present in the cart.
     * @param productName - Expected product name
     * @returns Promise<boolean> - true if the product row is visible
     */
    async isProductInCart(productName: string): Promise<boolean> {
        const productRow = this.getProductRow(productName);
        await productRow.waitFor({ state: 'visible' });
        return productRow.isVisible();
    }

    /**
     * Reads the product quantity from its cart row.
     * @param productName - Product name in the cart
     * @returns Promise<string> - Quantity shown in the cart
     */
    async getProductQuantity(productName: string): Promise<string> {
        return this.getProductRow(productName).getByRole('textbox').inputValue();
    }

    /**
     * Reads the product unit price from its cart row.
     * @param productName - Product name in the cart
     * @returns Promise<string> - Unit price shown in the cart
     */
    async getProductUnitPrice(productName: string): Promise<string> {
        return (await this.getProductRow(productName).getByRole('cell').nth(4).innerText()).trim();
    }

    /**
     * Reads the cart's final total.
     * @returns Promise<string> - Cart total shown by the store
     */
    async getCartTotal(): Promise<string> {
        const totalRow = this.page.getByRole('row').filter({
            has: this.page.getByText('Total:', { exact: true })
        });
        return (await totalRow.getByRole('cell').last().innerText()).trim();
    }

    private getProductRow(productName: string): Locator {
        return this.page.getByRole('row').filter({
            has: this.page.getByRole('link', { name: productName, exact: true })
        });
    }
}
