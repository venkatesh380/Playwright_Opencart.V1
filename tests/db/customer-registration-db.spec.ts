import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { executeQuery } from '../../utils/dbClient';
import dotenv from 'dotenv';
import type { RowDataPacket } from 'mysql2/promise';

dotenv.config();

type CustomerRecord = RowDataPacket & {
    firstname: string;
    lastname: string;
    email: string;
    status: number | string;
    date_added?: Date | string | null;
};

let customerEmail: string | undefined;

test.afterEach(async () => {
    if (customerEmail) {
        await executeQuery('DELETE FROM oc_customer WHERE email = ?', [customerEmail]);
        customerEmail = undefined;
    }
});

test('Register customer and verify Admin and DB records @master @regression @end-to-end @web @db', async ({
    homePage,
    registerPage,
    adminCustomersPage
}) => {
    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminUsername || !adminPassword) {
        throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be set in the environment.');
    }

    const customer = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: RandomDataUtil.getUniqueEmail(),
        telephone: RandomDataUtil.getPhoneNumber(),
        password: RandomDataUtil.getPassword(12)
    };
    customerEmail = customer.email;

    await test.step('1) Register a unique customer through the frontend', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
        await homePage.openRegistration();
        expect(await registerPage.isRegistrationPageExists()).toBeTruthy();
        await registerPage.completeRegistration(customer);
        expect(await registerPage.isAccountCreatedPageExists()).toBeTruthy();
    });

    await test.step('2) Verify the customer in the Admin Portal', async () => {
        await adminCustomersPage.login(adminUsername, adminPassword);
        await adminCustomersPage.openCustomerList();
        const customerRow = await adminCustomersPage.searchCustomer(customer.email);

        await expect(customerRow, 'Admin customer name should match generated data.')
            .toContainText(`${customer.firstName} ${customer.lastName}`);
        await expect(customerRow, 'Admin customer email should match generated data.')
            .toContainText(customer.email);
        await expect(customerRow, 'Newly registered customer should be enabled in Admin.')
            .toContainText('Enabled');
    });

    await test.step('3) Verify the customer in MySQL', async () => {
        const [dateAddedColumns] = await executeQuery<RowDataPacket[]>(
            'SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
            ['oc_customer', 'date_added']
        );
        const dateAddedColumnExists = dateAddedColumns.length > 0;
        const dateAddedSelection = dateAddedColumnExists ? ', date_added' : '';
        const [customerRows] = await executeQuery<CustomerRecord[]>(
            `SELECT firstname, lastname, email, status${dateAddedSelection} FROM oc_customer WHERE email = ?`,
            [customer.email]
        );

        expect(customerRows, 'Database should contain exactly one customer for the generated email.')
            .toHaveLength(1);

        const [customerRecord] = customerRows;
        expect(customerRecord.firstname, 'Database first name should match generated data.')
            .toBe(customer.firstName);
        expect(customerRecord.lastname, 'Database last name should match generated data.')
            .toBe(customer.lastName);
        expect(customerRecord.email, 'Database email should match generated data.')
            .toBe(customer.email);
        expect(Number(customerRecord.status), 'Newly registered customer should have enabled status in DB.')
            .toBe(1);

        if (dateAddedColumnExists) {
            expect(customerRecord.date_added, 'Database date_added should be populated when the column exists.')
                .toBeTruthy();
        }
    });
});
