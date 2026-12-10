import type { PageProps } from '../api';
import { Edit } from '../Edit';

export default function Inventory({ state, refresh }: PageProps) {
  return state.warehouses.map((w) => (
    <section key={w.id} className="glass">
      <h2 className="font-semibold">{w.name}</h2>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {Object.entries(w.stock).map(([item, qty]) => (
          <div key={item}>
            <dt className="capitalize">{item}</dt>
            <dd className={qty < 150 ? 'text-amber-300' : 'text-cyan-300'}>
              {qty} units{qty < 150 ? ' (low stock)' : ''}
            </dd>
          </div>
        ))}
      </dl>
      <Edit
        path={`manage/stock/${w.id}`}
        submit="Set stock"
        fields={[
          { name: 'item', label: 'Item', options: Object.keys(w.stock).map((i) => [i, i]) },
          { name: 'quantity', label: 'Available units', value: 100, min: 0, max: 10000 },
        ]}
        refresh={refresh}
      />
    </section>
  ));
}
