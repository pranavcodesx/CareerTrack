/* Live notifications: a Server-Sent Events stream with automatic fallback to polling every 20 seconds. */
import {$, db, api, API, boot, rr, toast} from './core';

interface Note { id: number; t: string; k: string; tm: number; rd: number; }
const REFRESH = ['notifications', 'applications', 'offers', 'interviews', 'dashboard'];   // pages that are safe to redraw
let es: EventSource | null = null, poll = 0, last = 0, started = false;

function badge() {
  const n = db.nt.filter(x => !x.rd).length, el = $('#bc');
  if (el) { el.textContent = String(n); (el as HTMLElement).hidden = !n; }
}

async function handle(n: Note) {
  if (n.id <= last || db.nt.some(x => x.id === n.id)) return;
  last = Math.max(last, n.id);
  db.nt.unshift({id: n.id, t: n.t, tm: n.tm, rd: 0} as any);
  badge();
  toast('🔔 ' + n.t);
  navigator.vibrate?.(12);
  await boot().catch(() => undefined);            // refresh applications, interviews and offers behind the scenes
  badge();
  const route = (location.hash.slice(2) || 'dashboard').split(/[/?]/)[0];
  if (REFRESH.includes(route)) rr();
}

async function pollOnce() {
  try {
    const d = await api('GET', `/student/notifications/poll?after=${last}`) as {items: Note[]};
    for (const n of d.items) await handle(n);
  } catch { /* offline: try again next time */ }
}

function startPolling() {
  if (poll) return;
  poll = window.setInterval(() => { if (!document.hidden) pollOnce(); }, 20000);
}

async function connect() {
  try {
    const t = await api('POST', '/student/stream-token') as {token: string; last: number};
    last = Math.max(last, t.last);
    es?.close();
    es = new EventSource(`${API}/stream?t=${encodeURIComponent(t.token)}&after=${last}`);
    es.addEventListener('notify', e => handle(JSON.parse((e as MessageEvent).data)));
    es.addEventListener('bye', () => { es?.close(); setTimeout(connect, 500); });
    es.onopen = () => { if (poll) { clearInterval(poll); poll = 0; } };
    es.onerror = () => { es?.close(); startPolling(); setTimeout(connect, 30000); };      // not available or dropped: poll meanwhile, retry later
  } catch { startPolling(); setTimeout(connect, 30000); }
}

export function initLive() {
  if (started || !$('.app')) return;
  started = true;
  last = Math.max(0, ...db.nt.map(n => n.id));
  connect();
}
