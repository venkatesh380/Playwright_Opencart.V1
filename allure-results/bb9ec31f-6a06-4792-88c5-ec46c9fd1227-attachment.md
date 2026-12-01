# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\users_api.spec.ts >> FakeStore Users API Tests >> PUT - Update User @master @regression @api
- Location: tests\api\users_api.spec.ts:91:5

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: undefined
```

# Test source

```ts
  1   | import Ajv from 'ajv';
  2   | import { test, expect } from '@playwright/test';
  3   | import dotenv from 'dotenv';
  4   | import { Routes } from '../../api/endpoints/routes';
  5   | import { DataProvider } from '../../utils/DataReader';
  6   | import { RandomDataUtil } from '../../utils/dataGenerator';
  7   | 
  8   | dotenv.config();
  9   | 
  10  | test.describe('FakeStore Users API Tests', () => {
  11  |     // ---------------------------------------------------------
  12  |     // Configuration
  13  |     // ---------------------------------------------------------
  14  | 
  15  |     const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  16  |     const USER_ID = Number(process.env.USER_ID);
  17  |     const LIMIT = Number(process.env.LIMIT);
  18  | 
  19  |     // ---------------------------------------------------------
  20  |     // GET
  21  |     // ---------------------------------------------------------
  22  | 
  23  |     test('GET - All Users @master @sanity @api', async ({ request }) => {
  24  |         const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);
  25  |         expect(response.status()).toBe(200);
  26  | 
  27  |         const users = await response.json();
  28  |         expect(Array.isArray(users)).toBeTruthy();
  29  |         expect(users.length, 'At least one user should be returned.').toBeGreaterThan(0);
  30  |     });
  31  | 
  32  |     test('GET - User by ID @master @sanity @api', async ({ request }) => {
  33  |         const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
  34  |         const response = await request.get(`${BASE_URL}${route}`);
  35  |         expect(response.status()).toBe(200);
  36  | 
  37  |         const user = await response.json();
  38  |         expect(user.id).toBe(USER_ID);
  39  |         expect(user.email).toEqual(expect.any(String));
  40  |         expect(user.username).toEqual(expect.any(String));
  41  |     });
  42  | 
  43  |     test('GET - Users with limit @master @sanity @api', async ({ request }) => {
  44  |         const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
  45  |         const response = await request.get(`${BASE_URL}${route}`);
  46  |         expect(response.status()).toBe(200);
  47  | 
  48  |         const users = await response.json();
  49  |         expect(Array.isArray(users)).toBeTruthy();
  50  |         expect(users.length, 'The user count should match the requested limit.').toBe(LIMIT);
  51  |     });
  52  | 
  53  |     test('GET - Users sorted ascending @master @regression @api', async ({ request }) => {
  54  |         const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
  55  |         const response = await request.get(`${BASE_URL}${route}`);
  56  |         expect(response.status()).toBe(200);
  57  | 
  58  |         const users = await response.json();
  59  |         expect(Array.isArray(users)).toBeTruthy();
  60  |         const userIds = users.map((user: { id: number }) => user.id);
  61  |         expect(userIds.length).toBeGreaterThan(0);
  62  |         expect(userIds).toEqual([...userIds].sort((left: number, right: number) => left - right));
  63  |     });
  64  | 
  65  |     test('GET - Users sorted descending @master @regression @api', async ({ request }) => {
  66  |         const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
  67  |         const response = await request.get(`${BASE_URL}${route}`);
  68  |         expect(response.status()).toBe(200);
  69  | 
  70  |         const users = await response.json();
  71  |         expect(Array.isArray(users)).toBeTruthy();
  72  |         const userIds = users.map((user: { id: number }) => user.id);
  73  |         expect(userIds.length).toBeGreaterThan(0);
  74  |         expect(userIds).toEqual([...userIds].sort((left: number, right: number) => right - left));
  75  |     });
  76  | 
  77  |     // ---------------------------------------------------------
  78  |     // POST / PUT / DELETE
  79  |     // ---------------------------------------------------------
  80  | 
  81  |     test('POST - Create User @master @regression @api', async ({ request }) => {
  82  |         const payload = RandomDataUtil.generateUserPayload();
  83  |         const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });
  84  |         expect(response.status(), 'Creating a user should return status 201.').toBe(201);
  85  | 
  86  |         const createdUser = await response.json();
  87  |         expect(createdUser.id).toEqual(expect.any(Number));
  88  |         expect(createdUser).toEqual(expect.objectContaining(payload));
  89  |     });
  90  | 
  91  |     test('PUT - Update User @master @regression @api', async ({ request }) => {
  92  |         const route = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
  93  |         const payload = RandomDataUtil.generateUserUpdatePayload();
  94  |         const response = await request.put(`${BASE_URL}${route}`, { data: payload });
  95  |         expect(response.status()).toBe(200);
  96  | 
  97  |         const updatedUser = await response.json();
> 98  |         expect(updatedUser.id).toBe(USER_ID);
      |                                ^ Error: expect(received).toBe(expected) // Object.is equality
  99  |         expect(updatedUser).toEqual(expect.objectContaining(payload));
  100 |     });
  101 | 
  102 |     test('DELETE - User by ID @master @regression @api', async ({ request }) => {
  103 |         const route = Routes.DELETE_USER.replace('{id}', String(USER_ID));
  104 |         const response = await request.delete(`${BASE_URL}${route}`);
  105 |         expect(response.status()).toBe(200);
  106 | 
  107 |         const deletedUser = await response.json();
  108 |         expect(deletedUser.id).toBe(USER_ID);
  109 |     });
  110 | 
  111 |     // ---------------------------------------------------------
  112 |     // Schema validation
  113 |     // ---------------------------------------------------------
  114 | 
  115 |     test('GET - User response schema @master @regression @api', async ({ request }) => {
  116 |         const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
  117 |         const response = await request.get(`${BASE_URL}${route}`);
  118 |         expect(response.status()).toBe(200);
  119 | 
  120 |         const user = await response.json();
  121 |         const schema = DataProvider.readJson('./api/schemas/user_api_schema.json');
  122 |         const ajv = new Ajv();
  123 |         const validateUser = ajv.compile(schema);
  124 |         const isValid = validateUser(user);
  125 | 
  126 |         if (!isValid) {
  127 |             console.error(ajv.errorsText(validateUser.errors));
  128 |         }
  129 |         expect(isValid, 'The user response should match user_api_schema.json.').toBeTruthy();
  130 |     });
  131 | 
  132 |     // ---------------------------------------------------------
  133 |     // End-to-end workflow
  134 |     // ---------------------------------------------------------
  135 | 
  136 |     test.describe.serial('User CRUD Workflow', () => {
  137 |         test('POST → PUT → DELETE - User workflow @master @regression @api', async ({ request }) => {
  138 |             const createPayload = RandomDataUtil.generateUserPayload();
  139 |             const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, {
  140 |                 data: createPayload
  141 |             });
  142 |             expect(createResponse.status()).toBe(201);
  143 | 
  144 |             const createdUser = await createResponse.json();
  145 |             const userId = createdUser.id;
  146 |             expect(userId).toEqual(expect.any(Number));
  147 | 
  148 |             const updatePayload = RandomDataUtil.generateUserUpdatePayload();
  149 |             const updateRoute = Routes.UPDATE_USER.replace('{id}', String(userId));
  150 |             const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
  151 |             expect(updateResponse.status()).toBe(200);
  152 | 
  153 |             const updatedUser = await updateResponse.json();
  154 |             expect(updatedUser.id).toBe(userId);
  155 |             expect(updatedUser).toEqual(expect.objectContaining(updatePayload));
  156 | 
  157 |             const deleteRoute = Routes.DELETE_USER.replace('{id}', String(userId));
  158 |             const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
  159 |             expect(deleteResponse.status()).toBe(200);
  160 |             const deletedUser = await deleteResponse.json();
  161 |             expect(deletedUser.id).toBe(userId);
  162 |         });
  163 |     });
  164 | });
  165 | 
```