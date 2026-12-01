# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\auth_api.spec.ts >> FakeStore Authentication API Tests >> POST - Login with invalid credentials @master @regression @api
- Location: tests\api\auth_api.spec.ts:41:5

# Error details

```
SyntaxError: Unexpected token 'u', "username o"... is not valid JSON
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import dotenv from 'dotenv';
  3  | import { Routes } from '../../api/endpoints/routes';
  4  | import { RandomDataUtil } from '../../utils/dataGenerator';
  5  | 
  6  | dotenv.config();
  7  | 
  8  | test.describe('FakeStore Authentication API Tests', () => {
  9  |     // ---------------------------------------------------------
  10 |     // Configuration
  11 |     // ---------------------------------------------------------
  12 | 
  13 |     const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  14 |     const USERNAME = process.env.USERNAME;
  15 |     const PASSWORD = process.env.PASSWORD;
  16 | 
  17 |     if (!USERNAME || !PASSWORD) {
  18 |         throw new Error('USERNAME and PASSWORD must be configured for FakeStore API tests.');
  19 |     }
  20 | 
  21 |     // ---------------------------------------------------------
  22 |     // Authentication
  23 |     // ---------------------------------------------------------
  24 | 
  25 |     test('POST - Login with valid credentials @master @sanity @api', async ({ request }) => {
  26 |         const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
  27 |             data: {
  28 |                 username: USERNAME,
  29 |                 password: PASSWORD
  30 |             }
  31 |         });
  32 | 
  33 |         expect(response.status(), 'Valid credentials should return status 201.').toBe(201);
  34 | 
  35 |         const responseBody = await response.json();
  36 | 
  37 |         expect(responseBody.token, 'The login response should contain a token.').toEqual(expect.any(String));
  38 |         expect(responseBody.token.length, 'The token should not be empty.').toBeGreaterThan(0);
  39 |     });
  40 | 
  41 |     test('POST - Login with invalid credentials @master @regression @api', async ({ request }) => {
  42 |         const payload = RandomDataUtil.generateInvalidLoginPayload();
  43 |         const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, { data: payload });
  44 | 
  45 |         expect(response.status(), 'Invalid credentials should return status 401.').toBe(401);
  46 | 
> 47 |         const responseBody = await response.json();
     |                              ^ SyntaxError: Unexpected token 'u', "username o"... is not valid JSON
  48 |         expect(responseBody.message).toBe('username or password is incorrect');
  49 |     });
  50 | });
  51 | 
```