import type { PageProps } from '../api';
import { Edit } from '../Edit';

const level = ['Low', 'Low', 'Medium', 'High', 'Critical'];

export default function Incidents({ state, refresh }: PageProps) {
  const severity = (value: number) => ({
    name: 'severity',
    label: 'Severity (1 to 5)',
    value,
    min: 1,
    max: 5,
  });
  return (
    <>
      <section className="glass">
        <h2 className="font-semibold">Report an incident</h2>
        <Edit
          path="manage/incident/new"
          submit="Report incident"
          refresh={refresh}
          fields={[
            { name: 'name', label: 'Incident name' },
            { name: 'zone', label: 'Area', options: state.zones.map((z) => [z.id, z.name]) },
            severity(3),
            { name: 'people', label: 'People affected', value: 200, min: 1, max: 100000 },
            {
              name: 'item',
              label: 'Supply needed',
              options: ['food', 'water', 'medicine', 'blankets'].map((i) => [i, i]),
            },
            { name: 'qty', label: 'Quantity', value: 100, min: 1, max: 500 },
          ]}
        />
      </section>
      {[...state.incidents].reverse().map((i) => (
        <article key={i.id} className="glass">
          <h2 className="font-semibold">{i.name}</h2>
          <p className="text-sm">
            {level[i.severity - 1]} severity, {i.status}. Relief order {i.orderId}.
          </p>
          {i.status === 'open' && (
            <Edit
              path={`manage/incident/${i.id}`}
              submit="Update severity"
              fields={[severity(i.severity)]}
              refresh={refresh}
              remove={`Close incident ${i.id}`}
            />
          )}
        </article>
      ))}
    </>
  );
}
