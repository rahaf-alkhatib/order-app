import { test, expect } from '@playwright/test';

// Team: Rahaf Al-Khatib and Ruaa Saati
const STUDENT_ID = '202310324';   // Rahaf Al-Khatib
const STUDENT_ID_2 = '202310135'; // Ruaa Saati
const TEAM_ID = `${STUDENT_ID}-${STUDENT_ID_2}`;

test.describe('Orders API', () => {

  test('valid request returns 201 with id, status and total', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: TEAM_ID, quantity: 2, unitPrice: 30 }
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.id).toBeTruthy();
    expect(body.status).toBe('PAID');
    expect(body.total).toBe(60);
  });

  test('total of exactly 100 gets no discount', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: TEAM_ID, quantity: 2, unitPrice: 50 }
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.total).toBe(100);
  });

  test('total above 100 gets 10% discount', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: TEAM_ID, quantity: 4, unitPrice: 50 }
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.total).toBe(180);
  });

  test('empty customer id returns 400', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: '', quantity: 2, unitPrice: 30 }
    });

    expect(response.status()).toBe(400);
    expect(await response.text()).toContain('Customer id is required');
  });

  test('quantity of zero returns 400', async ({ request }) => {
    const response = await request.post('/api/orders', {
      data: { customerId: TEAM_ID, quantity: 0, unitPrice: 30 }
    });

    expect(response.status()).toBe(400);
    expect(await response.text()).toContain('Quantity must be positive');
  });

  test('unknown order id returns 404', async ({ request }) => {
    const response = await request.get('/api/orders/does-not-exist');

    expect(response.status()).toBe(404);
  });

  test('created order can be read back by id', async ({ request }) => {
    const created = await request.post('/api/orders', {
      data: { customerId: TEAM_ID, quantity: 3, unitPrice: 10 }
    });
    expect(created.status()).toBe(201);
    const order = await created.json();

    const response = await request.get(`/api/orders/${order.id}`);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.id).toBe(order.id);
    expect(body.customerId).toBe(TEAM_ID);
    expect(body.quantity).toBe(3);
    expect(body.total).toBe(30);
  });
});
