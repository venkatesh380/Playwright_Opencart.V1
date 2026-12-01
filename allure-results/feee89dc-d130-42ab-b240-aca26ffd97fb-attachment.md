# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\shoppingJourney.spec.ts >> Complete customer shopping journey @master @sanity @regression @end-to-end @web
- Location: tests\web\shoppingJourney.spec.ts:25:1

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost/opencart/upload/
Call log:
  - navigating to "http://localhost/opencart/upload/", waiting until "load"

```

# Test source

```ts
  1  | import { test as base } from '@playwright/test';
  2  | import dotenv from 'dotenv';
  3  | import { AdminCustomersPage } from '../pages/AdminCustomersPage';
  4  | import { AccountPage } from '../pages/AccountPage';
  5  | import { CartPage } from '../pages/CartPage';
  6  | import { HomePage } from '../pages/HomePage';
  7  | import { LoginPage } from '../pages/LoginPage';
  8  | import { ProductPage } from '../pages/ProductPage';
  9  | import { RegisterPage } from '../pages/RegisterPage';
  10 | import { SearchResultsPage } from '../pages/SearchResultsPage';
  11 | 
  12 | dotenv.config();
  13 | 
  14 | const APP_URL = process.env.WEB_APP_URL;
  15 | 
  16 | if (!APP_URL) {
  17 |     throw new Error('WEB_APP_URL must be set in the environment.');
  18 | }
  19 | 
  20 | const ADMIN_URL = new URL('admin/index.php', APP_URL.endsWith('/') ? APP_URL : `${APP_URL}/`).toString();
  21 | 
  22 | type PageFixtures = {
  23 |     adminCustomersPage: AdminCustomersPage;
  24 |     homePage: HomePage;
  25 |     registerPage: RegisterPage;
  26 |     loginPage: LoginPage;
  27 |     accountPage: AccountPage;
  28 |     searchResultsPage: SearchResultsPage;
  29 |     productPage: ProductPage;
  30 |     cartPage: CartPage;
  31 | };
  32 | 
  33 | export const test = base.extend<PageFixtures>({
  34 |     adminCustomersPage: async ({ page }, use) => {
  35 |         await use(new AdminCustomersPage(page, ADMIN_URL));
  36 |     },
  37 |     homePage: async ({ page }, use) => {
> 38 |         await page.goto(APP_URL);
     |                    ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost/opencart/upload/
  39 |         await use(new HomePage(page));
  40 |     },
  41 |     registerPage: async ({ page }, use) => {
  42 |         await use(new RegisterPage(page));
  43 |     },
  44 |     loginPage: async ({ page }, use) => {
  45 |         await use(new LoginPage(page));
  46 |     },
  47 |     accountPage: async ({ page }, use) => {
  48 |         await use(new AccountPage(page));
  49 |     },
  50 |     searchResultsPage: async ({ page }, use) => {
  51 |         await use(new SearchResultsPage(page));
  52 |     },
  53 |     productPage: async ({ page }, use) => {
  54 |         await use(new ProductPage(page));
  55 |     },
  56 |     cartPage: async ({ page }, use) => {
  57 |         await use(new CartPage(page));
  58 |     }
  59 | });
  60 | 
  61 | test.afterEach(async ({ page, context }) => {
  62 |     if (!page.isClosed()) {
  63 |         await page.close();
  64 |     }
  65 |     await context.close();
  66 | });
  67 | 
  68 | export { expect } from '@playwright/test';
  69 | 
```