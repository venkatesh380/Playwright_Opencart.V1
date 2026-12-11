/**
 * Test Case: Independent OpenCart customer and shopping flows
 *
 * Tags: @master @web
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

test('Customer registration @end-to-end @master @sanity @regression @web', async ({
    homePage,
    registerPage,
    accountPage
}) => {
    const customer = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: RandomDataUtil.getUniqueEmail(),
        telephone: RandomDataUtil.getPhoneNumber(),
        password: RandomDataUtil.getPassword(12)
    };

    await test.step('1) Open the registration page', async () => {
        await homePage.openRegistration();
        expect(await registerPage.isRegistrationPageExists()).toBeTruthy();
    });

    await test.step('2) Register a unique customer', async () => {
        await registerPage.completeRegistration(customer);
        expect(await registerPage.isAccountCreatedPageExists()).toBeTruthy();
    });

    await test.step('3) Open the new customer account', async () => {
        await registerPage.continueToAccount();
        expect(await accountPage.isDashboardPageExists()).toBeTruthy();
    });

    console.log('Customer registration passed.');
});

test('Valid customer login @master @sanity @regression @web', async ({
    homePage,
    loginPage,
    accountPage
}) => {
    const { email, password } = Helper.getLoginDetails();

    await test.step('1) Open the login page', async () => {
        await homePage.openLogin();
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    await test.step('2) Log in with configured customer credentials', async () => {
        await loginPage.login(email, password);
        expect(await accountPage.isDashboardPageExists()).toBeTruthy();
    });

    console.log('Valid customer login passed.');
});

test('Invalid customer login @master @regression @web', async ({
    homePage,
    loginPage,
    accountPage
}) => {
    const email = RandomDataUtil.getUniqueEmail();
    const password = RandomDataUtil.getPassword(12);

    await test.step('1) Open the login page', async () => {
        await homePage.openLogin();
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    await test.step('2) Submit invalid credentials', async () => {
        await loginPage.submitLogin(email, password);
        expect(await loginPage.isInvalidCredentialsWarningVisible()).toBeTruthy();
        expect(await accountPage.isDashboardPageExists()).toBeFalsy();
    });

    console.log('Invalid customer login was rejected.');
});

test('Customer logout @master @sanity @regression @web', async ({
    homePage,
    loginPage,
    accountPage
}) => {
    const { email, password } = Helper.getLoginDetails();

    await test.step('1) Log in with configured customer credentials', async () => {
        await homePage.openLogin();
        await loginPage.login(email, password);
        expect(await accountPage.isDashboardPageExists()).toBeTruthy();
    });

    await test.step('2) Log out and confirm the logout page', async () => {
        await accountPage.logout();
        expect(await accountPage.isLogoutConfirmationPageExists()).toBeTruthy();
    });

    await test.step('3) Continue and verify the customer is logged out', async () => {
        await accountPage.continueAfterLogout();
        expect(await homePage.isHomePageExists()).toBeTruthy();
        await homePage.openLogin();
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    console.log('Customer logout passed.');
});

test('Product search @master @sanity @regression @web', async ({
    homePage,
    searchResultsPage
}) => {
    const { productName } = Helper.getProductDetails();

    await test.step('1) Search for the configured product', async () => {
        await homePage.searchProduct(productName);
        expect(await searchResultsPage.isSearchResultsPageExists()).toBeTruthy();
    });

    await test.step('2) Verify the matching product appears', async () => {
        expect(await searchResultsPage.isProductVisible(productName)).toBeTruthy();
    });

    console.log('Product search passed.');
});

test('Add product to cart @master @sanity @regression @web', async ({
    homePage,
    searchResultsPage,
    productPage,
    cartPage
}) => {
    const product = Helper.getProductDetails();

    await test.step('1) Find and open the configured product', async () => {
        await homePage.searchProduct(product.productName);
        expect(await searchResultsPage.isProductVisible(product.productName)).toBeTruthy();
        await searchResultsPage.openProduct(product.productName);
        expect(await productPage.isProductPageExists(product.productName)).toBeTruthy();
    });

    await test.step('2) Add the requested quantity to the cart', async () => {
        await productPage.setQuantity(product.productQuantity);
        await productPage.addToCart();
        expect(await productPage.isAddToCartConfirmed()).toBeTruthy();
    });

    await test.step('3) Verify the product and quantity in the cart', async () => {
        await homePage.openShoppingCart();
        expect(await cartPage.isCartPageExists()).toBeTruthy();
        expect(await cartPage.isProductInCart(product.productName)).toBeTruthy();
        expect(await cartPage.getProductQuantity(product.productName)).toBe(product.productQuantity);
    });

    console.log('Add product to cart passed.');
});
