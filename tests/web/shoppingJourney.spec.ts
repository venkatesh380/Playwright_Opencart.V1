/**
 * Test Case: Complete customer shopping journey
 *
 * Tags: @master @sanity @regression @end-to-end @web
 *
 * Steps:
 * 1) Register a unique customer and verify account creation
 * 2) Log out and authenticate with the new credentials
 * 3) Search for MacBook and add one unit to the cart
 * 4) Verify product, quantity, price, and cart total
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

const pageErrorsByPage = new WeakMap<object, string[]>();

test.beforeEach(async ({ page }) => {
    const pageErrors: string[] = [];
    pageErrorsByPage.set(page, pageErrors);
    page.on('pageerror', error => pageErrors.push(error.message));
});

test('Complete customer shopping journey @master @sanity @regression @end-to-end @web', async ({
    page,
    homePage,
    registerPage,
    loginPage,
    accountPage,
    searchResultsPage,
    productPage,
    cartPage
}) => {
    const product = Helper.getProductDetails();
    const customer = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: RandomDataUtil.getUniqueEmail(),
        telephone: RandomDataUtil.getPhoneNumber(),
        password: RandomDataUtil.getPassword(12)
    };
    const pageErrors = pageErrorsByPage.get(page);

    if (!pageErrors) {
        throw new Error('Page error tracking was not initialized.');
    }

    await test.step('1) Open the application', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('2) Open the registration page', async () => {
        await homePage.openRegistration();
        expect(await registerPage.isRegistrationPageExists()).toBeTruthy();
    });

    await test.step('3) Register a new customer', async () => {
        await registerPage.completeRegistration(customer);
        expect(await registerPage.isAccountCreatedPageExists()).toBeTruthy();
    });

    await test.step('4) Log out', async () => {
        await accountPage.logout();
        expect(await accountPage.isLogoutConfirmationPageExists()).toBeTruthy();
    });

    await test.step('5) Open the login page', async () => {
        await homePage.openLogin();
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    await test.step('6) Log in with the new customer credentials', async () => {
        await loginPage.login(customer.email, customer.password);
        expect(await accountPage.isDashboardPageExists()).toBeTruthy();
    });

    await test.step('7) Search for the known product', async () => {
        await homePage.searchProduct(product.productName);
        expect(await searchResultsPage.isSearchResultsPageExists()).toBeTruthy();
        expect(await searchResultsPage.isProductVisible(product.productName)).toBeTruthy();
    });

    await test.step('8) Open and verify product details', async () => {
        await searchResultsPage.openProduct(product.productName);
        expect(await productPage.isProductPageExists(product.productName)).toBeTruthy();
        expect(await productPage.getProductPrice()).toBe(product.totalPrice);
    });

    await test.step('9) Add the product to the cart', async () => {
        await productPage.setQuantity(product.productQuantity);
        await productPage.addToCart();
        expect(await productPage.isAddToCartConfirmed()).toBeTruthy();
    });

    await test.step('10) Open the shopping cart', async () => {
        await homePage.openShoppingCart();
        expect(await cartPage.isCartPageExists()).toBeTruthy();
    });

    await test.step('11) Verify the cart contains the correct product', async () => {
        expect(await cartPage.isProductInCart(product.productName)).toBeTruthy();
    });

    await test.step('12) Verify the cart quantity', async () => {
        expect(await cartPage.getProductQuantity(product.productName)).toBe(product.productQuantity);
    });

    await test.step('13) Verify the product price', async () => {
        expect(await cartPage.getProductUnitPrice(product.productName)).toBe(product.totalPrice);
    });

    await test.step('14) Verify the final cart total', async () => {
        expect(await cartPage.getCartTotal()).toBe(product.totalPrice);
    });

    await test.step('15) Verify the journey completed without page errors', async () => {
        expect(pageErrors).toEqual([]);
    });

    console.log('✅ Complete customer shopping journey passed.');
});
