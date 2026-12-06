import { Locator, Page } from '@playwright/test';

export class RegisterPage {
    private readonly page: Page;

    // Locators
    private readonly firstNameField: Locator;
    private readonly lastNameField: Locator;
    private readonly emailField: Locator;
    private readonly telephoneField: Locator;
    private readonly passwordField: Locator;
    private readonly passwordConfirmField: Locator;
    private readonly privacyPolicyCheckbox: Locator;
    private readonly continueButton: Locator;
    private readonly accountContinueLink: Locator;
    private readonly registrationHeading: Locator;
    private readonly accountCreatedHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.firstNameField = page.getByPlaceholder('First Name');
        this.lastNameField = page.getByPlaceholder('Last Name');
        this.emailField = page.getByPlaceholder('E-Mail');
        this.telephoneField = page.getByPlaceholder('Telephone');
        this.passwordField = page.getByPlaceholder('Password', { exact: true });
        this.passwordConfirmField = page.getByPlaceholder('Password Confirm');
        this.privacyPolicyCheckbox = page.getByRole('checkbox');
        this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
        this.accountContinueLink = page.getByRole('link', { name: 'Continue', exact: true });
        this.registrationHeading = page.getByRole('heading', { name: 'Register Account', exact: true });
        this.accountCreatedHeading = page.getByRole('heading', {
            name: 'Your Account Has Been Created!',
            exact: true
        });
    }

    /**
     * Verifies the registration form is displayed.
     * @returns Promise<boolean> - true if the registration form is displayed
     */
    async isRegistrationPageExists(): Promise<boolean> {
        await this.registrationHeading.waitFor({ state: 'visible' });
        return this.registrationHeading.isVisible();
    }

    /**
     * Completes and submits customer registration.
     * @param customer - Customer details for the registration form
     */
    async completeRegistration(customer: {
        firstName: string;
        lastName: string;
        email: string;
        telephone: string;
        password: string;
    }): Promise<void> {
        await this.firstNameField.fill(customer.firstName);
        await this.lastNameField.fill(customer.lastName);
        await this.emailField.fill(customer.email);
        await this.telephoneField.fill(customer.telephone);
        await this.passwordField.fill(customer.password);
        await this.passwordConfirmField.fill(customer.password);
        await this.privacyPolicyCheckbox.check();
        await this.continueButton.click();
    }

    /**
     * Verifies the account-created confirmation is displayed.
     * @returns Promise<boolean> - true if registration succeeded
     */
    async isAccountCreatedPageExists(): Promise<boolean> {
        return this.accountCreatedHeading.isVisible();
    }

    /**
     * Continues from the account-created confirmation to the account dashboard.
     */
    async continueToAccount(): Promise<void> {
        await this.accountContinueLink.click();
    }
}
