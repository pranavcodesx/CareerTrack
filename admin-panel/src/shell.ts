/* App shell for phones: floating bottom tab bar, "More" sheet, search sheet, back button, light/dark theme.
   This file is identical in student-portal/src and admin-panel/src. It only adds elements around the
   existing layout, so the desktop sidebar keeps working exactly as before. */
import {$, $$, S, esc, ROLE, db, navIcon, ini, media, charts} from './core';
import type {AppConfig} from './types';

type Theme = 'light' | 'dark' | 'auto';
type ThemeOrigin = {x: number; y: number};
type ViewTransitionDocument = Document & {startViewTransition?: (update: () => void) => {finished: Promise<void>}};

const SHELL: Record<string, {bottom: string[]; short: Record<string, string>; detail: Record<string, string>}> = {
  student: {
    bottom: ['dashboard', 'jobs', 'applications', 'interviews'],
    short: {dashboard: 'Home', jobs: 'Jobs', applications: 'Applied', interviews: 'Calendar'},
    detail: {'job/': 'Job Details', 'track/': 'Application Tracking', 'companies/': 'Company', 'test/': 'Aptitude Test', 'result/': 'Test Result'},
  },
  recruiter: {
    bottom: ['dashboard', 'applicants', 'jobs', 'interviews'],
    short: {dashboard: 'Home', applicants: 'Applicants', jobs: 'Jobs', interviews: 'Interviews'},
    detail: {},
  },
  admin: {
    bottom: ['dashboard', 'students', 'jobs', 'applications'],
    short: {dashboard: 'Home', students: 'Students', jobs: 'Jobs', applications: 'Applications'},
    detail: {'jobd/': 'Job Details', 'student/': 'Student Details', 'testd/': 'Test Details'},
  },
};

const ICON = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 13.2A8.5 8.5 0 1 1 10.8 3a6.8 6.8 0 0 0 10.2 10.2Z"/>',
  auto: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8m-4-4v4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  out: '<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
};
const svg = (paths: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;

/* ---------------------------------------------------------------- theme */
const dark = matchMedia('(prefers-color-scheme: dark)');
let themeTransitionId = 0;
function transitionTheme(update: () => void, origin?: ThemeOrigin) {
  const doc = document as ViewTransitionDocument;
  if (!origin || matchMedia('(prefers-reduced-motion: reduce)').matches || !doc.startViewTransition) {
    update();
    return;
  }
  const root = document.documentElement;
  const id = ++themeTransitionId;
  root.style.setProperty('--theme-origin-x', `${origin.x}px`);
  root.style.setProperty('--theme-origin-y', `${origin.y}px`);
  const transition = doc.startViewTransition(update);
  const clearOrigin = () => {
    if (id !== themeTransitionId) return;
    root.style.removeProperty('--theme-origin-x');
    root.style.removeProperty('--theme-origin-y');
  };
  void transition.finished.then(clearOrigin, clearOrigin);
}
export const getTheme = (): Theme => {
  const t = S.get(`theme_${ROLE}`, 'light');
  return t === 'light' || t === 'dark' ? t : 'auto';
};
export function applyTheme(t: Theme = getTheme()) {
  const effective = t === 'auto' ? (dark.matches ? 'dark' : 'light') : t;
  document.documentElement.dataset.theme = effective;
  document.documentElement.dataset.pref = t;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', effective === 'dark' ? '#0f0d1f' : '#f5f3ff');
  $$('[data-set-theme]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
}
export function setTheme(t: Theme, origin?: ThemeOrigin) {
  S.set(`theme_${ROLE}`, t);
  transitionTheme(() => {
    applyTheme(t);
    if (ROLE === 'admin') charts();
  }, origin);
}
dark.addEventListener?.('change', () => { if (getTheme() === 'auto') applyTheme('auto'); });

/* ---------------------------------------------------------------- sheets */
let closeCurrent: (() => void) | null = null;
function openSheet(html: string, kind = '') {
  closeCurrent?.();
  const root = document.createElement('div');
  root.className = `sheet ${kind}`.trim();
  root.innerHTML = `<div class="sheet-bg"></div><section class="sheet-panel" role="dialog" aria-modal="true"><div class="sheet-handle" aria-hidden="true"></div>${html}</section>`;
  document.body.append(root);
  document.body.classList.add('sheet-open');
  requestAnimationFrame(() => root.classList.add('in'));
  const panel = $('.sheet-panel', root) as HTMLElement;
  const close = () => {
    if (closeCurrent !== close) return;
    closeCurrent = null;
    root.classList.remove('in');
    document.body.classList.remove('sheet-open');
    document.removeEventListener('keydown', onKey);
    setTimeout(() => root.remove(), 260);
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  $('.sheet-bg', root).onclick = close;
  root.addEventListener('click', e => {
    const t = e.target as HTMLElement;
    if (t.closest('a[href^="#"], [data-sheet-close]')) setTimeout(close, 0);
  });
  /* swipe down on the sheet to dismiss it */
  let y0 = 0, dy = 0, drag = false;
  panel.addEventListener('touchstart', e => {
    if (panel.scrollTop > 0) return;
    y0 = e.touches[0].clientY; dy = 0; drag = true; panel.style.transition = 'none';
  }, {passive: true});
  panel.addEventListener('touchmove', e => {
    if (!drag) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    panel.style.transform = `translateY(${dy}px)`;
  }, {passive: true});
  panel.addEventListener('touchend', () => {
    if (!drag) return;
    drag = false; panel.style.transition = '';
    if (dy > 90) close(); else panel.style.transform = '';
  });
  closeCurrent = close;
  return root;
}

/* ---------------------------------------------------------------- shell */
export function initShell(c: AppConfig) {
  if (!$('.app') || $('#mobile-nav')) return;
  applyTheme();
  const cfg = SHELL[ROLE] || SHELL.student;
  const byId = (id: string) => c.nav.find(n => n[0] === id);
  const label = (n: string[]) => cfg.short[n[0]] || n[2];
  const alias = c.al || {};

  /* top bar: back button + page title (phones), search + theme buttons */
  const mb = $('#mb') as HTMLElement;
  mb.insertAdjacentHTML('afterend',
    `<button class="ib m-back" id="m-back" type="button" aria-label="Go back">${svg(ICON.back)}</button><div class="m-title" id="m-title" aria-live="polite"></div>`);
  const bell = $('.bell') as HTMLElement;
  bell.insertAdjacentHTML('beforebegin',
    (ROLE === 'student' ? `<button class="ib m-search" id="m-search" type="button" aria-label="Search">${svg(ICON.search)}</button>` : '') +
    `<button class="ib theme-btn" id="theme-btn" type="button" aria-label="Switch light and dark theme" title="Switch theme"><span class="i-sun">${svg(ICON.sun)}</span><span class="i-moon">${svg(ICON.moon)}</span></button>`);

  /* bottom tab bar */
  const bn = document.createElement('nav');
  bn.id = 'mobile-nav';
  bn.className = 'bn';
  bn.setAttribute('aria-label', 'Quick navigation');
  bn.innerHTML = cfg.bottom.map(id => {
    const n = byId(id);
    return n ? `<a href="#/${id}" data-id="${id}"><i>${navIcon(id)}</i><span>${esc(label(n))}</span></a>` : '';
  }).join('') + `<button type="button" data-more aria-haspopup="dialog"><i>${svg(ICON.more)}</i><span>More</span></button>`;
  $('#root').append(bn);

  const route = () => {
    const [path] = (location.hash.slice(2) || c.nav[0][0]).split('?');
    const [id, arg] = path.split('/');
    return {id, arg, group: alias[id] || id};
  };

  const sync = () => {
    const {id, arg, group} = route();
    const tab = $$('#mobile-nav a').find(a => a.dataset.id === group);
    $$('#mobile-nav a').forEach(a => a.classList.toggle('on', a === tab));
    $('#mobile-nav [data-more]').classList.toggle('on', !tab);
    const n = byId(group);
    const dk = arg ? id + '/' : '';
    const isDetail = !!dk && !!cfg.detail[dk];
    $('#m-title').textContent = (isDetail && cfg.detail[dk]) || (id === 'dashboard' ? 'Home' : n ? n[2] : 'CareerTrack');
    document.body.classList.toggle('has-back', isDetail);
    document.body.dataset.route = id;
  };

  addEventListener('hashchange', sync);
  sync();

  $('#m-back').onclick = () => {
    const {group} = route();
    if (history.length > 1) history.back(); else location.hash = `#/${group}`;
  };

  bn.addEventListener('click', e => {
    const t = e.target as HTMLElement;
    navigator.vibrate?.(6);
    if (t.closest('[data-more]')) openMore();
  });

  $('#theme-btn').onclick = event => {
    const button = event.currentTarget as HTMLButtonElement;
    const rect = button.getBoundingClientRect();
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', {
      x: event.clientX || rect.left + rect.width / 2,
      y: event.clientY || rect.top + rect.height / 2,
    });
  };

  const mSearch = $('#m-search');
  if (mSearch) mSearch.onclick = () => {
    const root = openSheet(`<form class="sh-search" role="search"><label class="sr-only" for="sh-q">${esc(c.sp)}</label>
      <div class="sh-sfield">${svg(ICON.search)}<input id="sh-q" type="search" placeholder="${esc(c.sp)}" autocomplete="off" enterkeyhint="search"></div>
      <button class="btn fill full" type="submit">Search</button></form>`, 'sheet-search');
    const input = $('#sh-q', root) as HTMLInputElement;
    setTimeout(() => input.focus(), 220);
    ($('form', root) as HTMLFormElement).onsubmit = ev => {
      ev.preventDefault();
      const q = input.value.trim();
      location.hash = q ? `#/${c.sv}?q=${encodeURIComponent(q)}` : `#/${c.sv}`;
    };
  };

  function openMore() {
    const rest = c.nav.filter(n => !cfg.bottom.includes(n[0]));
    const groups: [string, string[][]][] = [];
    rest.forEach(n => {
      const g = n[3] || 'More';
      const last = groups[groups.length - 1];
      if (last && last[0] === g) last[1].push(n); else groups.push([g, [n]]);
    });
    const u = c.user() as {n: string; photo?: string};
    const email = ROLE !== 'student' ? ((db as any).admin?.e || '') : (db.st[0]?.e || '');
    const av = u.photo ? `<img class="av" src="${esc(media(u.photo))}" alt="">` : `<span class="av">${ini(u.n)}</span>`;
    const pref = getTheme();
    const seg = (k: Theme, name: string, icon: string) =>
      `<button type="button" data-set-theme="${k}" aria-pressed="${pref === k}">${svg(icon)}<span>${name}</span></button>`;
    openSheet(`
      <a class="sh-user" href="#/${c.pf}">${av}<span><b>${esc(u.n)}</b><small>${esc(email || c.role)}</small></span><em aria-hidden="true">›</em></a>
      ${groups.map(([g, items]) => `<p class="sh-grp">${esc(g)}</p><div class="sh-tiles">${items.map(n =>
        `<a class="sh-tile ${location.hash.startsWith('#/' + n[0]) ? 'on' : ''}" href="#/${n[0]}"><i>${navIcon(n[0])}</i><span>${esc(n[2])}</span></a>`).join('')}</div>`).join('')}
      <p class="sh-grp">Appearance</p>
      <div class="sh-seg" role="group" aria-label="Theme">${seg('light', 'Light', ICON.sun)}${seg('dark', 'Dark', ICON.moon)}${seg('auto', 'Auto', ICON.auto)}</div>
      <div class="sh-foot">
        ${c.home ? `<a class="sh-link" href="${c.home}">${svg(ICON.globe)}Website</a>` : ''}
        <a class="sh-link out" href="#" data-a="out" data-to="${c.to}" data-sheet-close>${svg(ICON.out)}Log out</a>
      </div>`, 'sheet-more');
    $$('[data-set-theme]').forEach(b => b.onclick = () => setTheme(b.dataset.setTheme as Theme));
  }
}
