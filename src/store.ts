import type { State } from './types.js';

export interface Store {
  load: () => Promise<State | undefined>;
  save: (state: State) => Promise<void>;
  locked: <T>(fn: () => Promise<T>) => Promise<T>;
}

/** Upstash Redis over REST. Returns undefined when it is not configured. */
export function redisStore(env = process.env): Store | undefined {
  const url = env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return undefined;
  const call = async (...command: (string | number)[]): Promise<unknown> => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`Store HTTP ${res.status}`);
    return ((await res.json()) as { result: unknown }).result;
  };
  return {
    async load() {
      const saved = await call('GET', 'aegis:state');
      return typeof saved === 'string' ? (JSON.parse(saved) as State) : undefined;
    },
    async save(state) {
      await call('SET', 'aegis:state', JSON.stringify(state));
    },
    async locked(fn) {
      for (let attempt = 0; attempt < 40; attempt++) {
        if (await call('SET', 'aegis:lock', '1', 'NX', 'PX', 20_000)) {
          try {
            return await fn();
          } finally {
            await call('DEL', 'aegis:lock');
          }
        }
        await new Promise((done) => setTimeout(done, 250));
      }
      throw new Error('Store is busy');
    },
  };
}
