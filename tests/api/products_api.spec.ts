import Ajv from 'ajv';
import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('FakeStore Products API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const PRODUCT_ID = Number(process.env.PRODUCT_ID);
    const LIMIT = Number(process.env.LIMIT);
    const CATEGORY = 'electronics';

    // ---------------------------------------------------------
    // GET
    // ---------------------------------------------------------

    test('GET - All Products @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);
        expect(response.status(), 'The products endpoint should return status 200.').toBe(200);

        const products = await response.json();
        expect(Array.isArray(products), 'The products response should be an array.').toBeTruthy();
        expect(products.length, 'At least one product should be returned.').toBeGreaterThan(0);

        for (const product of products) {
            expect(product).toEqual(expect.objectContaining({
                id: expect.any(Number),
                title: expect.any(String),
                price: expect.any(Number),
                category: expect.any(String),
                image: expect.any(String)
            }));
        }
    });

    test('GET - Product by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'A valid product ID should return status 200.').toBe(200);

        const product = await response.json();
        expect(product.id).toBe(PRODUCT_ID);
        expect(product.title).toEqual(expect.any(String));
        expect(product.price).toEqual(expect.any(Number));
        expect(product.category).toEqual(expect.any(String));
        expect(product.image).toEqual(expect.any(String));
    });

    test('GET - Products with limit @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length, 'The product count should match the requested limit.').toBe(LIMIT);
    });

    test('GET - Products sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        const productIds = products.map((product: { id: number }) => product.id);
        expect(productIds.length).toBeGreaterThan(0);
        expect(productIds).toEqual([...productIds].sort((left: number, right: number) => left - right));
    });

    test('GET - Products sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        const productIds = products.map((product: { id: number }) => product.id);
        expect(productIds.length).toBeGreaterThan(0);
        expect(productIds).toEqual([...productIds].sort((left: number, right: number) => right - left));
    });

    test('GET - All Product Categories @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);
        expect(response.status()).toBe(200);

        const categories = await response.json();
        expect(Array.isArray(categories)).toBeTruthy();
        expect(categories.length).toBeGreaterThan(0);
        for (const category of categories) {
            expect(category).toEqual(expect.any(String));
        }
    });

    test('GET - Products by Category @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', CATEGORY);
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length).toBeGreaterThan(0);
        for (const product of products) {
            expect(product.category).toBe(CATEGORY);
        }
    });

    // ---------------------------------------------------------
    // POST / PUT / DELETE
    // ---------------------------------------------------------

    test('POST - Create Product @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateProductPayload();
        const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });
        expect(response.status(), 'Creating a product should return status 201.').toBe(201);

        const createdProduct = await response.json();
        expect(createdProduct.id).toEqual(expect.any(Number));
        expect(createdProduct).toEqual(expect.objectContaining(payload));
    });

    test('PUT - Update Product @master @regression @api', async ({ request }) => {
        const route = Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const payload = RandomDataUtil.generateUpdatedProductPayload();
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });
        expect(response.status()).toBe(200);

        const updatedProduct = await response.json();
        expect(updatedProduct.id).toBe(PRODUCT_ID);
        expect(updatedProduct).toEqual(expect.objectContaining(payload));
    });

    test('DELETE - Product by ID @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const deletedProduct = await response.json();
        expect(deletedProduct.id).toBe(PRODUCT_ID);
    });

    // ---------------------------------------------------------
    // Schema validation
    // ---------------------------------------------------------

    test('GET - Product response schema @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);

        const product = await response.json();
        const schema = DataProvider.readJson('./api/schemas/product_api_schema.json');
        const ajv = new Ajv();
        const validateProduct = ajv.compile(schema);
        const isValid = validateProduct(product);

        if (!isValid) {
            console.error(ajv.errorsText(validateProduct.errors));
        }
        expect(isValid, 'The product response should match product_api_schema.json.').toBeTruthy();
    });

    // ---------------------------------------------------------
    // End-to-end workflow
    // ---------------------------------------------------------

    test.describe.serial('Product CRUD Workflow', () => {
        test('POST → PUT → DELETE - Product workflow @master @regression @api', async ({ request }) => {
            const createPayload = RandomDataUtil.generateProductPayload();
            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, {
                data: createPayload
            });
            expect(createResponse.status()).toBe(201);

            const createdProduct = await createResponse.json();
            const productId = createdProduct.id;
            expect(productId).toEqual(expect.any(Number));

            const updatePayload = RandomDataUtil.generateUpdatedProductPayload();
            const updateRoute = Routes.UPDATE_PRODUCT.replace('{id}', String(productId));
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
            expect(updateResponse.status()).toBe(200);

            const updatedProduct = await updateResponse.json();
            expect(updatedProduct.id).toBe(productId);
            expect(updatedProduct).toEqual(expect.objectContaining(updatePayload));

            const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(productId));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
            expect(deleteResponse.status()).toBe(200);
        });
    });
});
