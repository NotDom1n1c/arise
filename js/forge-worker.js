import { buildHunter } from './bodies.js';
import { buildBoss } from './bosses.js';
onmessage = e => { const m = e.data, r = m.kind === 'boss' ? buildBoss(m.id) : buildHunter(m.p); postMessage({ n: m.n, r }); };
