import type { PageProps } from '../api';

type Row = [label: string, value: number];

function Bars({ title, rows, empty }: { title: string; rows: Row[]; empty: string }) {
  const max = Math.max(1, ...rows.map(([, v]) => v));
  return (
    <section className="glass space-y-2">
      <h2 className="font-semibold">{title}</h2>
      {rows.some(([, v]) => v > 0) ? (
        rows.map(([label, value]) => (
          <div key={label} className="text-sm">
            <div className="flex justify-between capitalize">
              <span>{label}</span>
              <span>{value}</span>
            </div>
            <div className="h-2 rounded bg-white/10" aria-hidden="true">
              <div className="h-2 rounded bg-aqua" style={{ width: `${(value / max) * 100}%` }} />
            </div>
          </div>
        ))
      ) : (
        <p className="text-sm text-muted">{empty}</p>
      )}
    </section>
  );
}

const tally = (keys: string[]): Row[] =>
  [...new Set(keys)].map((k) => [k, keys.filter((x) => x === k).length]);

export default function Analytics({ state }: PageProps) {
  const items = ['food', 'water', 'medicine', 'blankets'] as const;
  const done = state.orders.filter((o) => o.status === 'delivered');
  const seconds = done.flatMap((o) =>
    o.deliveredAt ? [(o.deliveredAt - o.createdAt) / 1000] : [],
  );
  const average = seconds.length
    ? `${Math.round(seconds.reduce((a, b) => a + b, 0) / seconds.length)} seconds`
    : 'no deliveries yet';
  const download = () => {
    const rows = [
      'order,item,quantity,severity,status',
      ...state.orders.map((o) => [o.id, o.item, o.qty, o.severity, o.status].join(',')),
    ];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }));
    a.download = 'aegis-orders.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <>
      <div className="glass flex flex-wrap items-center justify-between gap-2">
        <p>Average time from request to delivery (simulated clock): {average}</p>
        <button className="btn" onClick={download}>
          Export orders CSV
        </button>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Bars
          title="Orders by status"
          rows={tally(state.orders.map((o) => o.status))}
          empty="No orders yet."
        />
        <Bars
          title="Vehicles by status"
          rows={tally(state.vehicles.map((v) => v.status))}
          empty="No vehicles registered."
        />
        <Bars
          title="Stock across warehouses"
          rows={items.map((i) => [i, state.warehouses.reduce((n, w) => n + w.stock[i], 0)])}
          empty="All stock is used up."
        />
        <Bars
          title="Supplies delivered"
          rows={items.map((i) => [
            i,
            done.filter((o) => o.item === i).reduce((n, o) => n + o.qty, 0),
          ])}
          empty="Approve an order to see deliveries here."
        />
        <Bars
          title="Agent actions in the recent log"
          rows={tally(state.log.map((l) => l.agent))}
          empty="No agent actions yet."
        />
      </div>
    </>
  );
}
