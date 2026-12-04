/**
 * Test Case: OpenCart login with external test data
 *
 * Tags: @master @datadriven @web
 */

import path from 'node:path';
import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';

type LoginTestCase = {
    testName: string;
    email: string;
    password: string;
    expected: 'success' | 'failure';
};

const loginTestCases = DataProvider.readJson(
    path.resolve(__dirname, '../../testdata/opencart_logindata.json')
) as LoginTestCase[];

loginTestCases.forEach((testCase, index) => {
    test(`${testCase.testName} (data row ${index + 1}) @master @datadriven @web`, async ({
        homePage,
        loginPage,
        accountPage
    }) => {
        const email = testCase.email === '$APP_EMAIL' ? process.env.APP_EMAIL : testCase.email.trim();
        const password = testCase.password === '$APP_PASSWORD' ? process.env.APP_PASSWORD : testCase.password.trim();

        if (testCase.expected === 'success' && (!email || !password)) {
            throw new Error('APP_EMAIL and APP_PASSWORD must be set for the successful login row.');
        }

        await test.step('1) Open the login page', async () => {
            await homePage.openLogin();
            expect(await loginPage.isLoginPageExists()).toBeTruthy();
        });

        await test.step('2) Submit the row credentials and verify the expected result', async () => {
            if (testCase.expected === 'success') {
                await loginPage.login(email, password);
                expect(await accountPage.isDashboardPageExists()).toBeTruthy();
            } else {
                await loginPage.submitLogin(email, password);
                expect(await loginPage.isLoginPageExists()).toBeTruthy();
                expect(await loginPage.isInvalidCredentialsWarningVisible()).toBeTruthy();
                expect(await accountPage.isDashboardPageExists()).toBeFalsy();
            }
        });

        console.log(`Data-driven login row ${index + 1} (${testCase.expected}) passed.`);
    });
});
