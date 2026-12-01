import Ajv from 'ajv';
import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('FakeStore Carts API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const CART_ID = Number(process.env.CART_ID);
    const USER_ID = Number(process.env.USER_ID);
    const PRODUCT_ID = Number(process.env.PRODUCT_ID);
    const LIMIT = Number(process.env.LIMIT);
    const START_DATE = process.env.START_DATE;
    const END_DATE = process.env.END_DATE;

    // ---------------------------------------------------------
    // GET
    // ---------------------------------------------------------

    test('GET - All Carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length, 'At least one cart should be returned.').toBeGreaterThan(0);
    });

    test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const cart = await response.json();
        expect(cart.id).toBe(CART_ID);
        expect(cart.userId).toEqual(expect.any(Number));
        expect(Array.isArray(cart.products)).toBeTruthy();
        expect(cart.products.length).toBeGreaterThan(0);
    });

    test('GET - Carts within date range @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', String(START_DATE))
            .replace('{enddate}', String(END_DATE));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length).toBeGreaterThan(0);

        const rangeStart = Date.parse(`${START_DATE}T00:00:00.000Z`);
        const rangeEnd = Date.parse(`${END_DATE}T23:59:59.999Z`);
        for (const cart of carts) {
            const cartTimestamp = Date.parse(cart.date);
            expect(Number.isNaN(cartTimestamp), 'Each cart should have a valid date.').toBeFalsy();
            expect(cartTimestamp).toBeGreaterThanOrEqual(rangeStart);
            expect(cartTimestamp).toBeLessThanOrEqual(rangeEnd);
        }
    });

    test('GET - Carts by user ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USER_CART.replace('{userId}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length, 'The user should have at least one cart.').toBeGreaterThan(0);
        for (const cart of carts) {
            expect(cart.userId).toBe(USER_ID);
        }
    });

    test('GET - Carts with limit @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length, 'The cart count should match the requested limit.').toBe(LIMIT);
    });

    test('GET - Carts sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        const cartIds = carts.map((cart: { id: number }) => cart.id);
        expect(cartIds.length).toBeGreaterThan(0);
        expect(cartIds).toEqual([...cartIds].sort((left: number, right: number) => left - right));
    });

    test('GET - Carts sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        const cartIds = carts.map((cart: { id: number }) => cart.id);
        expect(cartIds.length).toBeGreaterThan(0);
        expect(cartIds).toEqual([...cartIds].sort((left: number, right: number) => right - left));
    });

    // ---------------------------------------------------------
    // POST / PUT / DELETE
    // ---------------------------------------------------------

    test('POST - Create Cart @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateCartPayload(USER_ID);
        payload.products[0].productId = PRODUCT_ID;

        const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });
        expect(response.status(), 'Creating a cart should return status 201.').toBe(201);

        const createdCart = await response.json();
        expect(createdCart.id).toEqual(expect.any(Number));
        expect(createdCart.userId).toBe(USER_ID);
        expect(createdCart.products).toEqual(payload.products);
    });

    test('PUT - Update Cart @master @regression @api', async ({ request }) => {
        const getRoute = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const getResponse = await request.get(`${BASE_URL}${getRoute}`);
        expect(getResponse.status()).toBe(200);
        const existingCart = await getResponse.json();

        const payload = RandomDataUtil.generateUpdatedCartPayload(existingCart.userId);
        const originalProduct = existingCart.products[0];
        payload.products[0].productId = originalProduct.productId;
        payload.products[0].quantity = originalProduct.quantity + 1;

        const updateRoute = Routes.UPDATE_CART.replace('{id}', String(CART_ID));
        const response = await request.put(`${BASE_URL}${updateRoute}`, { data: payload });
        expect(response.status()).toBe(200);

        const updatedCart = await response.json();
        expect(updatedCart.id).toBe(CART_ID);
        expect(updatedCart.products[0].quantity).toBe(originalProduct.quantity + 1);
    });

    test('DELETE - Cart by ID @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_CART.replace('{id}', String(CART_ID));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const deletedCart = await response.json();
        expect(deletedCart.id).toBe(CART_ID);
    });

    // ---------------------------------------------------------
    // Schema validation
    // ---------------------------------------------------------

    test('GET - Cart response schema @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const cart = await response.json();
        const schema = DataProvider.readJson('./api/schemas/cart_api_schema.json');
        const ajv = new Ajv();
        const validateCart = ajv.compile(schema);
        const isValid = validateCart(cart);

        if (!isValid) {
            console.error(ajv.errorsText(validateCart.errors));
        }
        expect(isValid, 'The cart response should match cart_api_schema.json.').toBeTruthy();
    });

    // ---------------------------------------------------------
    // End-to-end workflow
    // ---------------------------------------------------------

    test.describe.serial('Cart CRUD Workflow', () => {
        test('POST → PUT → DELETE - Cart workflow @master @regression @api', async ({ request }) => {
            const createPayload = RandomDataUtil.generateCartPayload(USER_ID);
            createPayload.products[0].productId = PRODUCT_ID;

            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, {
                data: createPayload
            });
            expect(createResponse.status()).toBe(201);

            const createdCart = await createResponse.json();
            const cartId = createdCart.id;
            expect(cartId).toEqual(expect.any(Number));

            const updatePayload = RandomDataUtil.generateUpdatedCartPayload(createdCart.userId);
            updatePayload.products[0].productId = createdCart.products[0].productId;
            updatePayload.products[0].quantity = createdCart.products[0].quantity + 1;

            const updateRoute = Routes.UPDATE_CART.replace('{id}', String(cartId));
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
            expect(updateResponse.status()).toBe(200);

            const updatedCart = await updateResponse.json();
            expect(updatedCart.id).toBe(cartId);
            expect(updatedCart.products[0].quantity).toBe(updatePayload.products[0].quantity);

            const deleteRoute = Routes.DELETE_CART.replace('{id}', String(cartId));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
            expect(deleteResponse.status()).toBe(200);
        });
    });
});
