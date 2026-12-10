import type { PageProps } from '../api';
import { Edit } from '../Edit';

export default function Fleet({ state, refresh }: PageProps) {
  const fields = (capacity: number, fuel: number) => [
    { name: 'capacity', label: 'Capacity', value: capacity, min: 50, max: 2000 },
    { name: 'fuel', label: 'Fuel %', value: fuel, min: 0, max: 100 },
  ];
  const cards = state.vehicles.map((v) => {
    const o = state.orders.find((x) => x.id === v.orderId);
    return (
      <article key={v.id} className="glass">
        <h2 className="font-semibold">Vehicle {v.id}</h2>
        <p className={v.status === 'broken' ? 'text-red-400' : 'text-cyan-300'}>
          Status: {v.status}
        </p>
        <p>
          Load: {o ? `${o.qty} ${o.item}` : 'empty'} of {v.capacity} capacity
        </p>
        <p>Mission: {o ? `${o.id} to ${o.place}` : 'none'}</p>
        <label>
          Fuel {v.fuel}% <progress max={100} value={v.fuel} className="w-full" />
        </label>
        {v.status !== 'delivering' && (
          <Edit
            path={`manage/vehicle/${v.id}`}
            submit={v.status === 'broken' ? 'Save and mark repaired' : 'Save vehicle'}
            fields={fields(v.capacity, v.fuel)}
            refresh={refresh}
            remove={`Remove vehicle ${v.id}`}
          />
        )}
      </article>
    );
  });
  return (
    <>
      <section className="glass">
        <h2 className="font-semibold">Add a vehicle</h2>
        <Edit
          path="manage/vehicle/new"
          submit="Add vehicle"
          fields={[
            ...fields(300, 100),
            {
              name: 'warehouse',
              label: 'Based at',
              options: state.warehouses.map((w) => [w.id, w.name]),
            },
          ]}
          refresh={refresh}
        />
      </section>
      {cards}
    </>
  );
}
