export type Point = [number, number];
export type Item = 'food' | 'water' | 'medicine' | 'blankets';
export interface Hazard {
  pos: Point;
  radiusKm: number;
}
export interface Zone extends Hazard {
  id: string;
  name: string;
  vulnerability: number;
  risk: number;
  danger: boolean;
}
export interface Warehouse {
  id: string;
  name: string;
  pos: Point;
  stock: Record<Item, number>;
}
export interface Vehicle {
  id: string;
  pos: Point;
  capacity: number;
  fuel: number;
  status: 'idle' | 'delivering' | 'broken';
  orderId?: string;
}
export interface Order {
  id: string;
  place: string;
  pos: Point;
  item: Item;
  qty: number;
  severity: number;
  people: number;
  createdAt: number;
  status: 'pending' | 'awaiting' | 'held' | 'assigned' | 'delivered' | 'cancelled';
  approved?: boolean;
  deliveredAt?: number;
  reason?: string;
  vehicleId?: string;
  warehouseId?: string;
  path?: Point[];
}
export interface Incident {
  id: string;
  name: string;
  zoneId: string;
  severity: number;
  orderId: string;
  status: 'open' | 'closed';
}
export interface LogEntry {
  seq: number;
  at: number;
  agent: string;
  message: string;
}
export interface State {
  zones: Zone[];
  warehouses: Warehouse[];
  vehicles: Vehicle[];
  orders: Order[];
  incidents: Incident[];
  blocks: Hazard[];
  rainBoost: number;
  weather: 'live' | 'fallback';
  log: LogEntry[];
  seq: number;
  approval?: boolean;
  lastTick?: number;
}
export interface Deps {
  rain: () => Promise<{ mm: number; source: State['weather'] }>;
  route: (points: Point[]) => Promise<Point[][]>;
}
