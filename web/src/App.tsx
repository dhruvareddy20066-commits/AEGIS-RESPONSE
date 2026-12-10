import { motion } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { useSwarm } from './api';

const pages = {
  command: ['Command Center', lazy(() => import('./pages/Command'))],
  incidents: ['Incidents', lazy(() => import('./pages/Incidents'))],
  orders: ['Relief Orders', lazy(() => import('./pages/Orders'))],
  inventory: ['Inventory', lazy(() => import('./pages/Inventory'))],
  fleet: ['Fleet', lazy(() => import('./pages/Fleet'))],
  agents: ['Agents', lazy(() => import('./pages/Agents'))],
  simulation: ['Simulation', lazy(() => import('./pages/Simulation'))],
  analytics: ['Analytics', lazy(() => import('./pages/Analytics'))],
  log: ['Activity Log', lazy(() => import('./pages/Log'))],
} as const;
const current = (): keyof typeof pages => {
  const name = location.hash.slice(1);
  return name in pages ? (name as keyof typeof pages) : 'command';
};
const skeleton = (
  <div className="glass h-64 animate-pulse" role="status">
    Loading…
  </div>
);

export function App() {
  const [name, setName] = useState(current);
  const { state, error, refresh } = useSwarm();
  const [wide, setWide] = useState(true);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const onHash = () => setName(current());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);
  const [title, Page] = pages[name];
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-3 p-3 md:flex-row">
      <nav
        aria-label="Main"
        className={`glass flex flex-wrap gap-1 md:flex-col md:self-start ${wide ? 'md:w-56' : 'md:w-20'}`}
      >
        <strong className="w-full text-lg tracking-wide text-aqua">
          {wide ? 'AEGIS RESPONSE' : 'AR'}
        </strong>
        {Object.entries(pages).map(([key, [label]]) => (
          <a
            key={key}
            href={`#${key}`}
            title={label}
            aria-label={label}
            aria-current={key === name ? 'page' : undefined}
            className="nav-link"
          >
            {wide ? label : label.slice(0, 2)}
          </a>
        ))}
        <button className="btn mt-2 hidden md:block" onClick={() => setWide(!wide)}>
          {wide ? 'Collapse' : 'Open'}
        </button>
      </nav>
      <main className="min-w-0 flex-1 space-y-3">
        <header className="glass flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="text-sm text-muted">
              Bengaluru region. Simulated operations data. Weather: {state?.weather ?? 'loading'}
            </p>
          </div>
          <div className="text-right text-sm">
            <p className={error || !state ? 'text-amber' : 'text-ok'} role="status">
              {error ? 'Connection problem' : state ? 'Network operational' : 'Connecting'}
            </p>
            <time className="text-muted">{now.toLocaleTimeString('en-IN')}</time>
          </div>
        </header>
        {error && (
          <p role="alert" className="glass text-amber-300">
            {error}
          </p>
        )}
        <Suspense fallback={skeleton}>
          {state ? (
            <motion.div
              key={name}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              <Page state={state} refresh={refresh} />
            </motion.div>
          ) : (
            skeleton
          )}
        </Suspense>
      </main>
    </div>
  );
}
