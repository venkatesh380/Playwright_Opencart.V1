import Ajv from 'ajv';
import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('FakeStore Users API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const USER_ID = Number(process.env.USER_ID);
    const LIMIT = Number(process.env.LIMIT);

    // ---------------------------------------------------------
    // GET
    // ---------------------------------------------------------

    test('GET - All Users @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);
        expect(response.status()).toBe(200);

        const users = await response.json();
        expect(Array.isArray(users)).toBeTruthy();
        expect(users.length, 'At least one user should be returned.').toBeGreaterThan(0);
    });

    test('GET - User by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const user = await response.json();
        expect(user.id).toBe(USER_ID);
        expect(user.email).toEqual(expect.any(String));
        expect(user.username).toEqual(expect.any(String));
    });

    test('GET - Users with limit @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const users = await response.json();
        expect(Array.isArray(users)).toBeTruthy();
        expect(users.length, 'The user count should match the requested limit.').toBe(LIMIT);
    });

    test('GET - Users sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const users = await response.json();
        expect(Array.isArray(users)).toBeTruthy();
        const userIds = users.map((user: { id: number }) => user.id);
        expect(userIds.length).toBeGreaterThan(0);
        expect(userIds).toEqual([...userIds].sort((left: number, right: number) => left - right));
    });

    test('GET - Users sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const users = await response.json();
        expect(Array.isArray(users)).toBeTruthy();
        const userIds = users.map((user: { id: number }) => user.id);
        expect(userIds.length).toBeGreaterThan(0);
        expect(userIds).toEqual([...userIds].sort((left: number, right: number) => right - left));
    });

    // ---------------------------------------------------------
    // POST / PUT / DELETE
    // ---------------------------------------------------------

    test('POST - Create User @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUserPayload();
        const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });
        expect(response.status(), 'Creating a user should return status 201.').toBe(201);

        const createdUser = await response.json();
        expect(createdUser.id).toEqual(expect.any(Number));
        expect(payload).toEqual(expect.objectContaining({
            email: expect.any(String),
            username: expect.any(String),
            password: expect.any(String)
        }));
    });

    test('PUT - Update User @master @regression @api', async ({ request }) => {
        const route = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
        const payload = RandomDataUtil.generateUserUpdatePayload();
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });
        expect(response.status()).toBe(200);

        const updatedUser = await response.json();
        expect(updatedUser).toEqual(expect.objectContaining(payload));
    });

    test('DELETE - User by ID @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_USER.replace('{id}', String(USER_ID));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const deletedUser = await response.json();
        expect(deletedUser.id).toBe(USER_ID);
    });

    // ---------------------------------------------------------
    // Schema validation
    // ---------------------------------------------------------

    test('GET - User response schema @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const user = await response.json();
        const schema = DataProvider.readJson('./api/schemas/user_api_schema.json');
        const ajv = new Ajv();
        const validateUser = ajv.compile(schema);
        const isValid = validateUser(user);

        if (!isValid) {
            console.error(ajv.errorsText(validateUser.errors));
        }
        expect(isValid, 'The user response should match user_api_schema.json.').toBeTruthy();
    });

    // ---------------------------------------------------------
    // End-to-end workflow
    // ---------------------------------------------------------

    test.describe.serial('User CRUD Workflow', () => {
        test('POST → PUT → DELETE - User workflow @master @regression @api', async ({ request }) => {
            const createPayload = RandomDataUtil.generateUserPayload();
            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, {
                data: createPayload
            });
            expect(createResponse.status()).toBe(201);

            const createdUser = await createResponse.json();
            const userId = createdUser.id;
            expect(userId).toEqual(expect.any(Number));

            const updatePayload = RandomDataUtil.generateUserUpdatePayload();
            const updateRoute = Routes.UPDATE_USER.replace('{id}', String(userId));
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
            expect(updateResponse.status()).toBe(200);

            const updatedUser = await updateResponse.json();
            expect(updatedUser).toEqual(expect.objectContaining(updatePayload));

            const deleteRoute = Routes.DELETE_USER.replace('{id}', String(userId));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
            expect(deleteResponse.status()).toBe(200);
        });
    });
});
