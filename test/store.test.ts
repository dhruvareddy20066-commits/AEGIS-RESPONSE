import request from 'supertest';
import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import type { Store } from '../src/store.js';

it('keeps approvals across separate server instances', async () => {
  let saved: string | undefined;
  const store: Store = {
    load: async () => (saved ? JSON.parse(saved) : undefined),
    save: async (s) => {
      saved = JSON.stringify(s);
    },
    locked: (fn) => fn(),
  };
  const deps = {
    rain: async () => ({ mm: 0, source: 'fallback' as const }),
    route: async (p: [number, number][]) => [p],
  };
  const first = createApp(deps, true, store).app;
  const second = createApp(deps, true, store).app;
  await request(first).get('/api/state').expect(200);
  await request(first).post('/api/orders/o1/approve').expect(200);
  const { body } = await request(second).get('/api/state').expect(200);
  expect(body.orders[0].approved).toBe(true);
});
