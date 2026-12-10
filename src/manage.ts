import { z } from 'zod';
import { abort } from './agents/delivery.js';
import { post } from './geo.js';
import type { State } from './types.js';

export const errors: Record<number, string> = {
  400: 'Check the values and try again',
  404: 'That record no longer exists',
  409: 'Not allowed while it is in its current state',
};
const num = (min: number, max: number) => z.coerce.number().int().min(min).max(max);
const item = z.enum(['food', 'water', 'medicine', 'blankets']);
const stock = z.object({ item, quantity: num(0, 10000) });
const vehicle = z.object({ capacity: num(50, 2000), fuel: num(0, 100) });
const incident = z.object({
  name: z.string().trim().min(3).max(80),
  zone: z.string(),
  severity: num(1, 5),
  people: num(1, 100000),
  item,
  qty: num(1, 500),
});
const change = z.object({ severity: num(1, 5) });
const removal = z.object({ remove: z.literal(true) });

/** Applies one operator change and returns an HTTP status. */
export function manage(s: State, kind: string, id: string, body: unknown): number {
  const done = (message: string): number => {
    post(s, 'Operator', message);
    return 200;
  };
  if (kind === 'stock') {
    const w = s.warehouses.find((x) => x.id === id);
    const d = stock.safeParse(body);
    if (!w) return 404;
    if (!d.success) return 400;
    w.stock[d.data.item] = d.data.quantity;
    return done(`${w.name}: ${d.data.item} set to ${d.data.quantity}`);
  }
  if (kind === 'vehicle') {
    const v = s.vehicles.find((x) => x.id === id);
    if (id !== 'new' && !v) return 404;
    if (v?.status === 'delivering') return 409;
    if (v && removal.safeParse(body).success) {
      s.vehicles = s.vehicles.filter((x) => x !== v);
      return done(`${v.id} removed`);
    }
    const d = vehicle.safeParse(body);
    if (!d.success) return 400;
    if (v) {
      Object.assign(v, d.data, { status: 'idle' });
      return done(`${v.id} updated`);
    }
    const base = z.object({ warehouse: z.string() }).safeParse(body);
    const home = s.warehouses.find((w) => w.id === base.data?.warehouse);
    if (!home) return 400;
    const next = `v${Math.max(0, ...s.vehicles.map((x) => Number(x.id.slice(1)))) + 1}`;
    s.vehicles.push({ id: next, pos: [...home.pos], status: 'idle', ...d.data });
    return done(`${next} added at ${home.name}`);
  }
  if (kind !== 'incident') return 404;
  if (id === 'new') {
    const d = incident.safeParse(body);
    const zone = s.zones.find((x) => x.id === d.data?.zone);
    if (!d.success || !zone) return 400;
    const { name, severity, people, qty } = d.data;
    const orderId = `o${s.orders.length + 1}`;
    s.orders.push({
      id: orderId,
      place: `${zone.name} shelter`,
      pos: zone.pos,
      item: d.data.item,
      qty,
      severity,
      people,
      createdAt: Date.now(),
      status: 'pending',
    });
    const next = `i${s.incidents.length + 1}`;
    s.incidents.push({ id: next, name, zoneId: zone.id, severity, orderId, status: 'open' });
    return done(`${next} reported, relief order ${orderId} raised`);
  }
  const i = s.incidents.find((x) => x.id === id);
  if (!i) return 404;
  if (i.status === 'closed') return 409;
  const o = s.orders.find((x) => x.id === i.orderId);
  if (removal.safeParse(body).success) {
    i.status = 'closed';
    if (o && o.status !== 'delivered' && o.status !== 'cancelled') {
      const v = s.vehicles.find((x) => x.orderId === o.id);
      if (v) abort(s, o, v, 'incident closed');
      o.status = 'cancelled';
    }
    return done(`${i.id} closed`);
  }
  const d = change.safeParse(body);
  if (!d.success) return 400;
  i.severity = d.data.severity;
  if (o) o.severity = d.data.severity;
  return done(`${i.id} severity set to ${i.severity}`);
}
