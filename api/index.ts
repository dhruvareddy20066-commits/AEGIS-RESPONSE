import { createApp } from '../src/app.js';
import { createDeps } from '../src/services.js';
import { redisStore } from '../src/store.js';

const store = redisStore();
if (!store) throw new Error('Connect Upstash Redis to this Vercel project, then redeploy.');

export default createApp(createDeps(), true, store).app;
