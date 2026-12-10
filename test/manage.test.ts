import request from 'supertest';
import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';

it('validates and applies operator changes', async () => {
  const { app } = createApp(
    { rain: async () => ({ mm: 0, source: 'fallback' }), route: async (p) => [p] },
    true,
  );
  const send = (path: string, body: object) => request(app).post(`/api/manage/${path}`).send(body);
  await send('stock/w1', { item: 'food', quantity: -1 }).expect(400);
  await send('vehicle/new', { capacity: '400', fuel: '80', warehouse: 'w1' }).expect(200);
  await send('vehicle/v4', { remove: true }).expect(200);
  const report = {
    name: 'Lake breach',
    zone: 'z2',
    severity: 4,
    people: 90,
    item: 'food',
    qty: 20,
  };
  const made = await send('incident/new', report).expect(200);
  expect(made.body.orders.at(-1).status).toBe('awaiting');
  const closed = await send('incident/i3', { remove: true }).expect(200);
  expect(closed.body.orders.at(-1).status).toBe('cancelled');
});
