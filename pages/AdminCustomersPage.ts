import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

export class AdminCustomersPage {
    private readonly page: Page;
    private readonly adminUrl: string;
    private readonly usernameField: Locator;
    private readonly passwordField: Locator;
    private readonly loginButton: Locator;
    private readonly emailFilter: Locator;
    private readonly filterButton: Locator;

    constructor(page: Page, adminUrl: string) {
        this.page = page;
        this.adminUrl = adminUrl;
        this.usernameField = page.getByRole('textbox', { name: 'Username', exact: true });
        this.passwordField = page.getByRole('textbox', { name: 'Password', exact: true });
        this.loginButton = page.getByRole('button', { name: /Login/ });
        this.emailFilter = page.getByRole('textbox', { name: 'E-Mail', exact: true });
        this.filterButton = page.getByRole('button', { name: /Filter/ });
    }

    async login(username: string, password: string): Promise<void> {
        await this.page.goto(this.adminUrl);
        await this.usernameField.fill(username);
        await this.passwordField.fill(password);
        await this.loginButton.click();
        await expect(this.page).toHaveURL(/route=common\/dashboard/);
    }

    async openCustomerList(): Promise<void> {
        const userToken = new URL(this.page.url()).searchParams.get('user_token');

        if (!userToken) {
            throw new Error('Admin user token was not found after login.');
        }

        const customersUrl = new URL(this.adminUrl);
        customersUrl.searchParams.set('route', 'customer/customer');
        customersUrl.searchParams.set('user_token', userToken);
        await this.page.goto(customersUrl.toString());
        await expect(this.page.getByRole('heading', { name: 'Customers', exact: true })).toBeVisible();
    }

    async searchCustomer(email: string): Promise<Locator> {
        await this.emailFilter.fill(email);
        await this.filterButton.click();

        const customerRow = this.page.getByRole('row').filter({ hasText: email });
        await expect(customerRow, `Admin customer list should contain exactly one row for ${email}.`).toHaveCount(1);
        return customerRow;
    }
}
