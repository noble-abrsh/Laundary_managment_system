const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const app = require('../server');
const pool = require('../config/db');

let server;
let baseUrl;
const createdOrderIds = [];
const createdCustomerIds = [];

async function request(method, path, body) {
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' },
    };
    if (body !== undefined) {
        options.body = JSON.stringify(body);
    }
    const res = await fetch(`${baseUrl}${path}`, options);
    const json = await res.json();
    return { status: res.status, body: json };
}

describe('Laundry Management System - Customer & Order API', () => {
    before(async () => {
        server = http.createServer(app);
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
    });

    after(async () => {
        try {
            if (createdOrderIds.length > 0) {
                await pool.query('DELETE FROM orders WHERE order_id = ANY($1::int[])', [
                    createdOrderIds,
                ]);
            }
            if (createdCustomerIds.length > 0) {
                await pool.query('DELETE FROM customers WHERE customer_id = ANY($1::int[])', [
                    createdCustomerIds,
                ]);
            }
        } finally {
            await pool.end();
            await new Promise((resolve) => server.close(resolve));
        }
    });

    describe('Customer Module', () => {
        it('1. Successful customer creation and CRUD/search flow', async () => {
            const createRes = await request('POST', '/customers', {
                fullname: 'Test Laundry Customer',
                phone: '555-0199',
                address: '42 Clean Street',
            });

            assert.equal(createRes.status, 201);
            assert.equal(createRes.body.success, true);
            assert.equal(createRes.body.data.fullname, 'Test Laundry Customer');
            assert.equal(createRes.body.data.phone, '555-0199');
            assert.equal(createRes.body.data.address, '42 Clean Street');
            assert.ok(createRes.body.data.customer_id);
            assert.ok(createRes.body.data.created_at);

            const customerId = createRes.body.data.customer_id;
            createdCustomerIds.push(customerId);

            const listRes = await request('GET', '/customers');
            assert.equal(listRes.status, 200);
            assert.equal(listRes.body.success, true);
            assert.ok(listRes.body.data.some((c) => c.customer_id === customerId));

            const getRes = await request('GET', `/customers/${customerId}`);
            assert.equal(getRes.status, 200);
            assert.equal(getRes.body.data.customer_id, customerId);

            const searchByName = await request('GET', '/customers/search?q=Laundry');
            assert.equal(searchByName.status, 200);
            assert.ok(searchByName.body.data.some((c) => c.customer_id === customerId));

            const searchByPhone = await request('GET', '/customers/search?q=555-0199');
            assert.equal(searchByPhone.status, 200);
            assert.ok(searchByPhone.body.data.some((c) => c.customer_id === customerId));

            const updateRes = await request('PUT', `/customers/${customerId}`, {
                address: '99 Fresh Ave',
            });
            assert.equal(updateRes.status, 200);
            assert.equal(updateRes.body.data.address, '99 Fresh Ave');
        });

        it('2. Missing customer fields returns 400', async () => {
            const missingFullname = await request('POST', '/customers', {
                phone: '555-0100',
                address: '10 Oak Rd',
            });
            assert.equal(missingFullname.status, 400);
            assert.equal(missingFullname.body.success, false);

            const missingPhone = await request('POST', '/customers', {
                fullname: 'No Phone User',
                address: '10 Oak Rd',
            });
            assert.equal(missingPhone.status, 400);
            assert.equal(missingPhone.body.success, false);
        });

        it('3. Customer not found returns 404', async () => {
            const getRes = await request('GET', '/customers/99999999');
            assert.equal(getRes.status, 404);
            assert.equal(getRes.body.success, false);

            const updateRes = await request('PUT', '/customers/99999999', {
                fullname: 'Ghost',
            });
            assert.equal(updateRes.status, 404);
            assert.equal(updateRes.body.success, false);

            const deleteRes = await request('DELETE', '/customers/99999999');
            assert.equal(deleteRes.status, 404);
            assert.equal(deleteRes.body.success, false);
        });
    });

    describe('Order Module & Business Rules', () => {
        let testCustomerId;
        let testOrderId;

        before(async () => {
            const res = await request('POST', '/customers', {
                fullname: 'Order Flow Customer',
                phone: '555-0200',
                address: '12 Wash Blvd',
            });
            assert.equal(res.status, 201);
            testCustomerId = res.body.data.customer_id;
            createdCustomerIds.push(testCustomerId);
        });

        it('4. Successful order creation, retrieval, update, status update, and summaries', async () => {
            const createRes = await request('POST', '/orders', {
                customer_id: testCustomerId,
                description: 'Wash & Fold - 3 shirts, 2 trousers',
                quantity: 5,
                total_price: 25.5,
                order_date: '2026-12-16T10:00:00.000Z',
            });

            assert.equal(createRes.status, 201);
            assert.equal(createRes.body.success, true);
            assert.equal(createRes.body.data.customer_id, testCustomerId);
            assert.equal(createRes.body.data.description, 'Wash & Fold - 3 shirts, 2 trousers');
            assert.equal(createRes.body.data.quantity, 5);
            assert.equal(Number(createRes.body.data.total_price), 25.5);
            assert.equal(createRes.body.data.status, 'pending');

            testOrderId = createRes.body.data.order_id;
            createdOrderIds.push(testOrderId);

            const getAllRes = await request('GET', '/orders');
            assert.equal(getAllRes.status, 200);
            assert.ok(getAllRes.body.data.some((o) => o.order_id === testOrderId));

            const getByIdRes = await request('GET', `/orders/${testOrderId}`);
            assert.equal(getByIdRes.status, 200);
            assert.equal(getByIdRes.body.data.customer_name, 'Order Flow Customer');

            const byCustomerRes = await request('GET', `/orders/customer/${testCustomerId}`);
            assert.equal(byCustomerRes.status, 200);
            assert.ok(byCustomerRes.body.data.some((o) => o.order_id === testOrderId));

            const updateOrderRes = await request('PUT', `/orders/${testOrderId}`, {
                description: 'Dry Clean - Suit',
                quantity: 2,
                total_price: 30,
            });
            assert.equal(updateOrderRes.status, 200);
            assert.equal(updateOrderRes.body.data.quantity, 2);
            assert.equal(Number(updateOrderRes.body.data.total_price), 30);

            const statusRes = await request('PATCH', `/orders/${testOrderId}/status`, {
                status: 'completed',
            });
            assert.equal(statusRes.status, 200);
            assert.equal(statusRes.body.data.status, 'completed');

            const dailyRes = await request('GET', '/orders/summary/daily?date=2026-12-16');
            assert.equal(dailyRes.status, 200);
            assert.equal(dailyRes.body.success, true);
            assert.ok(dailyRes.body.data.length >= 1);

            const monthlyRes = await request('GET', '/orders/summary/monthly?month=2026-12');
            assert.equal(monthlyRes.status, 200);
            assert.equal(monthlyRes.body.success, true);
            assert.ok(monthlyRes.body.data.length >= 1);
        });

        it('5. Invalid customer_id returns 400 (malformed) and 404 (non-existent)', async () => {
            const malformed = await request('POST', '/orders', {
                customer_id: 'abc',
                description: 'Shirts',
                quantity: 1,
                total_price: 10,
            });
            assert.equal(malformed.status, 400);
            assert.equal(malformed.body.success, false);

            const nonExistent = await request('POST', '/orders', {
                customer_id: 99999999,
                description: 'Shirts',
                quantity: 1,
                total_price: 10,
            });
            assert.equal(nonExistent.status, 404);
            assert.equal(nonExistent.body.success, false);
        });

        it('6. Invalid quantity (<= 0 or non-integer) and negative total_price return 400', async () => {
            const zeroQty = await request('POST', '/orders', {
                customer_id: testCustomerId,
                description: 'Blanket',
                quantity: 0,
                total_price: 15,
            });
            assert.equal(zeroQty.status, 400);

            const negativeQty = await request('POST', '/orders', {
                customer_id: testCustomerId,
                description: 'Blanket',
                quantity: -3,
                total_price: 15,
            });
            assert.equal(negativeQty.status, 400);

            const floatQty = await request('POST', '/orders', {
                customer_id: testCustomerId,
                description: 'Blanket',
                quantity: 1.5,
                total_price: 15,
            });
            assert.equal(floatQty.status, 400);

            const negativePrice = await request('POST', '/orders', {
                customer_id: testCustomerId,
                description: 'Blanket',
                quantity: 1,
                total_price: -5,
            });
            assert.equal(negativePrice.status, 400);
        });

        it('7. Invalid order status returns 400', async () => {
            const badCreateStatus = await request('POST', '/orders', {
                customer_id: testCustomerId,
                description: 'Curtains',
                quantity: 2,
                total_price: 20,
                status: 'in_progress',
            });
            assert.equal(badCreateStatus.status, 400);

            const badUpdateStatus = await request('PATCH', `/orders/${testOrderId}/status`, {
                status: 'shipped',
            });
            assert.equal(badUpdateStatus.status, 400);
        });

        it('8. Order not found returns 404', async () => {
            const getRes = await request('GET', '/orders/99999999');
            assert.equal(getRes.status, 404);

            const putRes = await request('PUT', '/orders/99999999', {
                quantity: 3,
            });
            assert.equal(putRes.status, 404);

            const patchRes = await request('PATCH', '/orders/99999999/status', {
                status: 'canceled',
            });
            assert.equal(patchRes.status, 404);

            const deleteRes = await request('DELETE', '/orders/99999999');
            assert.equal(deleteRes.status, 404);
        });

        it('9. Customer deletion with existing orders is prevented (409), then succeeds after order deletion', async () => {
            const blockedDelete = await request('DELETE', `/customers/${testCustomerId}`);
            assert.equal(blockedDelete.status, 409);
            assert.equal(blockedDelete.body.success, false);

            const deleteOrderRes = await request('DELETE', `/orders/${testOrderId}`);
            assert.equal(deleteOrderRes.status, 200);
            assert.equal(deleteOrderRes.body.success, true);

            const allowedDelete = await request('DELETE', `/customers/${testCustomerId}`);
            assert.equal(allowedDelete.status, 200);
            assert.equal(allowedDelete.body.success, true);
        });

        it('10. Database errors are handled cleanly without crashing', async () => {
            const originalQuery = pool.query.bind(pool);
            const originalConsoleError = console.error;
            console.error = () => {};

            try {
                pool.query = async () => {
                    const err = new Error('Simulated unexpected database failure');
                    throw err;
                };

                const unexpectedErrRes = await request('GET', '/customers');
                assert.equal(unexpectedErrRes.status, 500);
                assert.equal(unexpectedErrRes.body.success, false);
                assert.equal(unexpectedErrRes.body.message, 'Internal server error');

                pool.query = async () => {
                    const err = new Error('duplicate key value violates unique constraint');
                    err.code = '23505';
                    throw err;
                };

                const uniqueViolationRes = await request('POST', '/customers', {
                    fullname: 'Dup Email',
                    phone: '555-0300',
                    email: 'dup@example.com',
                });
                assert.equal(uniqueViolationRes.status, 409);
                assert.equal(uniqueViolationRes.body.success, false);
            } finally {
                pool.query = originalQuery;
                console.error = originalConsoleError;
            }
        });

        it('11. Malformed JSON, numeric overflow, and repeated bad requests do not stall subsequent requests', async () => {
            const badJsonRes = await fetch(`${baseUrl}/customers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: '{invalid json',
            });
            assert.equal(badJsonRes.status, 400);
            const badJsonBody = await badJsonRes.json();
            assert.equal(badJsonBody.success, false);

            const overflowRes = await request('POST', '/orders', {
                customer_id: 1,
                description: 'Overflow test',
                quantity: 99999999999,
                total_price: 10,
            });
            assert.equal(overflowRes.status, 400);
            assert.equal(overflowRes.body.success, false);

            const healthyRes = await request('GET', '/customers');
            assert.equal(healthyRes.status, 200);
            assert.equal(healthyRes.body.success, true);
        });
    });
});
