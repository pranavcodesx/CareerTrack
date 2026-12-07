/* CareerBot chat widget: a floating button that opens a chat panel (full screen on phones). */
import {$, esc, api, db} from './core';

interface Card { t: string; s: string; h: string; b: string; }
interface Msg { r: 'u' | 'b'; t: string; cards?: Card[]; chips?: string[]; }
const KEY = 'ct_chat_v1';
let msgs: Msg[] = [], ctx: Record<string, unknown> = {}, busy = false;

const svg = (p: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICON = {
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', send: '<path d="m22 2-11 11M22 2l-7 20-4-9-9-4z"/>', trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
};

function load() {
  try { const d = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (d) { msgs = d.msgs || []; ctx = d.ctx || {}; } } catch { /* start fresh */ }
}
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({msgs: msgs.slice(-40), ctx})); } catch { /* storage full or blocked */ } };

/* light markdown: **bold**, *italic*, new lines and bullet lines. Text is escaped first, so it is always safe. */
const md = (t: string) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>').replace(/\n/g, '<br>');

function welcome(): Msg {
  const first = (db.st[0]?.n || '').split(' ')[0] || 'there';
  return {r: 'b', t: `Hi ${first}! I am **CareerBot**, your free placement assistant. I know your applications, interviews and open jobs, and I can practise interviews with you.`,
    chips: ['My applications', 'Next interview', 'Recommend jobs for me', 'Mock interview', 'Resume tips']};
}

function bubble(m: Msg, last: boolean) {
  if (m.r === 'u') return `<div class="cb-m u"><p>${esc(m.t)}</p></div>`;
  return `<div class="cb-m b"><span class="cb-av">${svg(ICON.chat)}</span><div class="cb-body"><p>${md(m.t)}</p>${(m.cards || []).length ? `<div class="cb-cards">${m.cards!.map(c => `<a class="cb-card" href="${esc(c.h || '#')}" ${c.h ? '' : 'tabindex="-1"'}><span><b>${esc(c.t)}</b>${c.s ? `<small>${esc(c.s)}</small>` : ''}</span>${c.b ? `<em>${esc(c.b)}</em>` : ''}</a>`).join('')}</div>` : ''}${last && (m.chips || []).length ? `<div class="cb-chips">${m.chips!.map(c => `<button type="button" data-cb-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}</div></div>`;
}

function draw() {
  const box = $('#cb-log'); if (!box) return;
  box.innerHTML = msgs.map((m, i) => bubble(m, i === msgs.length - 1 && !busy)).join('') + (busy ? '<div class="cb-m b"><span class="cb-av">' + svg(ICON.chat) + '</span><div class="cb-body"><p class="cb-typing"><i></i><i></i><i></i></p></div></div>' : '');
  box.scrollTop = box.scrollHeight;
}

async function send(text: string) {
  text = text.trim();
  if (!text || busy) return;
  msgs.push({r: 'u', t: text}); busy = true; draw(); save();
  try {
    const r = await api('POST', '/student/chat', {message: text, ctx}) as {text: string; cards: Card[]; chips: string[]; ctx: Record<string, unknown>};
    ctx = r.ctx || {};
    msgs.push({r: 'b', t: r.text, cards: r.cards, chips: r.chips});
  } catch (e: any) {
    msgs.push({r: 'b', t: e?.error || 'I could not reach the server. Please check your connection and try again.', chips: ['My applications']});
  }
  busy = false; draw(); save();
}

const isOpen = () => document.body.classList.contains('cb-open');
function toggle(open = !isOpen()) {
  document.body.classList.toggle('cb-open', open);
  $('#cb-fab').setAttribute('aria-expanded', String(open));
  if (open) { if (!msgs.length) { msgs = [welcome()]; save(); } draw(); setTimeout(() => ($('#cb-in') as HTMLInputElement)?.focus({preventScroll: true}), 250); }
}

export function initChat() {
  if (!$('.app') || $('#cb-fab')) return;
  load();
  const root = document.createElement('div');
  root.innerHTML = `<button id="cb-fab" class="cb-fab" type="button" aria-label="Open CareerBot assistant" aria-expanded="false"><span class="o">${svg(ICON.chat)}</span><span class="c">${svg(ICON.x)}</span></button>
  <section id="cb-panel" class="cb-panel" role="dialog" aria-label="CareerBot assistant">
    <header><span class="cb-av big">${svg(ICON.chat)}</span><div><b>CareerBot</b><small>Free placement assistant</small></div><button type="button" id="cb-clear" aria-label="Clear chat" title="Clear chat">${svg(ICON.trash)}</button><button type="button" id="cb-close" aria-label="Close chat">${svg(ICON.x)}</button></header>
    <div id="cb-log" class="cb-log" aria-live="polite"></div>
    <form id="cb-form" class="cb-form"><input id="cb-in" type="text" autocomplete="off" maxlength="400" placeholder="Ask about jobs, interviews, resume..." aria-label="Message"><button type="submit" aria-label="Send">${svg(ICON.send)}</button></form>
  </section>`;
  while (root.firstChild) $('#root').append(root.firstChild);
  $('#cb-fab').onclick = () => toggle();
  $('#cb-close').onclick = () => toggle(false);
  $('#cb-clear').onclick = () => { msgs = [welcome()]; ctx = {}; busy = false; save(); draw(); };
  ($('#cb-form') as HTMLFormElement).onsubmit = e => { e.preventDefault(); const i = $('#cb-in') as HTMLInputElement; const t = i.value; i.value = ''; send(t); };
  $('#cb-log').addEventListener('click', e => {
    const t = e.target as HTMLElement, chip = t.closest('[data-cb-chip]') as HTMLElement | null, card = t.closest('a.cb-card');
    if (chip) send(chip.dataset.cbChip || '');
    else if (card && matchMedia('(max-width:760px)').matches) toggle(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) toggle(false); });
}
