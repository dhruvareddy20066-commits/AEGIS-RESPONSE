import request from 'supertest';
import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';

it('dispatches only after approval and rejects repeats', async () => {
  const { app, tick } = createApp(
    { rain: async () => ({ mm: 0, source: 'fallback' }), route: async (p) => [p] },
    true,
  );
  await tick();
  const get = async () => (await request(app).get('/api/state')).body;
  const first = (await get()).orders[0];
  expect(first.status).toBe('awaiting');
  await request(app).post(`/api/orders/${first.id}/approve`).expect(200);
  await request(app).post(`/api/orders/${first.id}/approve`).expect(409);
  await request(app).post(`/api/orders/${first.id}/cancel`).expect(200);
  expect((await get()).orders[0].status).toBe('cancelled');
});
