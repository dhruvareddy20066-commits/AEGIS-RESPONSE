import { useState } from 'react';
import type { PageProps } from '../api';

export default function Log({ state }: PageProps) {
  const [query, setQuery] = useState('');
  const rows = [...state.log]
    .reverse()
    .filter((l) => `${l.agent} ${l.message}`.toLowerCase().includes(query.toLowerCase()));
  const download = () => {
    const cell = (v: string) => `"${v.replaceAll('"', '""')}"`;
    const csv = [
      'time,actor,action',
      ...rows.map((l) => [new Date(l.at).toISOString(), l.agent, l.message].map(cell).join(',')),
    ].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'aegis-activity.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <section className="glass space-y-3">
      <label>
        Search actor, order or vehicle
        <input className="field" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <button className="btn" onClick={download} disabled={!rows.length}>
        Export CSV
      </button>
      <ul className="space-y-1 text-sm">
        {rows.map((l) => (
          <li key={l.seq}>
            <time className="text-muted">{new Date(l.at).toLocaleTimeString('en-IN')}</time>{' '}
            <b>{l.agent}:</b> {l.message}
          </li>
        ))}
        {!rows.length && <li>No matching entries.</li>}
      </ul>
    </section>
  );
}
