import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('FakeStore Authentication API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

    // ---------------------------------------------------------
    // Authentication
    // ---------------------------------------------------------

    test('POST - Login with valid credentials @master @sanity @api', async ({ request }) => {
        const usersResponse = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);
        expect(usersResponse.status(), 'The user endpoint should provide valid test credentials.').toBe(200);
        const users = await usersResponse.json();
        expect(Array.isArray(users)).toBeTruthy();
        expect(users.length).toBeGreaterThan(0);

        const validUser = users[0];
        expect(validUser.username).toEqual(expect.any(String));
        expect(validUser.password).toEqual(expect.any(String));

        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: {
                username: validUser.username,
                password: validUser.password
            }
        });

        expect(response.status(), 'Valid credentials should return status 201.').toBe(201);

        const responseBody = await response.json();

        expect(responseBody.token, 'The login response should contain a token.').toEqual(expect.any(String));
        expect(responseBody.token.length, 'The token should not be empty.').toBeGreaterThan(0);
    });

    test('POST - Login with invalid credentials @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateInvalidLoginPayload();
        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, { data: payload });

        expect(response.status(), 'Invalid credentials should return status 401.').toBe(401);

        const responseBody = await response.text();
        expect(responseBody).toContain('username or password is incorrect');
    });
});
