import { Locator, Page } from '@playwright/test';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly productPrice: Locator;
    private readonly quantityField: Locator;
    private readonly addToCartButton: Locator;
    private readonly addToCartSuccessMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.productPrice = page.getByRole('heading', { level: 2 });
        this.quantityField = page.getByRole('textbox', { name: 'Qty' });
        this.addToCartButton = page.getByRole('button', { name: 'Add to Cart', exact: true });
        this.addToCartSuccessMessage = page.getByText('Success: You have added', { exact: false });
    }

    /**
     * Verifies the expected product details page is displayed.
     * @param productName - Expected product name
     * @returns Promise<boolean> - true if the details page is displayed
     */
    async isProductPageExists(productName: string): Promise<boolean> {
        const heading = this.page.getByRole('heading', { level: 1, name: productName, exact: true });
        await heading.waitFor({ state: 'visible' });
        return heading.isVisible();
    }

    /**
     * Reads the displayed product price.
     * @returns Promise<string> - Product price text
     */
    async getProductPrice(): Promise<string> {
        return (await this.productPrice.innerText()).trim();
    }

    /**
     * Sets the quantity to add to the cart.
     * @param quantity - Requested product quantity
     */
    async setQuantity(quantity: string): Promise<void> {
        await this.quantityField.fill(quantity);
    }

    /**
     * Adds the selected quantity to the cart.
     */
    async addToCart(): Promise<void> {
        await this.addToCartButton.click();
        await this.addToCartSuccessMessage.waitFor({ state: 'visible' });
    }

    /**
     * Verifies the product-added confirmation is displayed.
     * @returns Promise<boolean> - true if the add-to-cart confirmation is displayed
     */
    async isAddToCartConfirmed(): Promise<boolean> {
        return this.addToCartSuccessMessage.isVisible();
    }
}
