/* New student pages: Interviews & Calendar, Company Directory.
   Same pattern as the other pages: a view function returns HTML, buttons use data-a="..." actions. */
import {$, esc, m, db, call, co, job, left, elig, fd, toast, ask, media, A, ui, FV, head} from './core';
import type {Company, Drive, Interview} from './types';

const me = () => db.st[0];
const svg = (p: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cal: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M8 2v4m8-4v4M3 10h18"/>',
  flag: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="8" r="3.5"/><path d="M21 21v-2a4 4 0 0 0-3-3.9M16 4.2a3.5 3.5 0 0 1 0 6.6"/>',
  down: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  chev: '<path d="m9 5 7 7-7 7"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  job: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
};

export const logo = (c: Company | undefined, cls = 'xp-logo') =>
  c && c.lg ? `<span class="${cls}"><img src="${esc(media(c.lg))}" alt=""></span>`
    : `<span class="${cls} ph">${esc((c?.n || '?').slice(0, 1).toUpperCase())}</span>`;

const pad = (n: number) => String(n).padStart(2, '0');
const keyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayKey = () => keyOf(new Date());
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const isUrl = (s: string) => /^https?:\/\//i.test(s.trim());

/* ================================================================ calendar events */
type Kind = 'interview' | 'drive' | 'deadline';
interface Ev { id: string; kind: Kind; key: string; at: number; title: string; sub: string; time: string; place: string; mode: string; ref: number; badge?: string; past: boolean; }

function parseTime(tm: string): [number, number] | null {
  const x = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec((tm || '').trim());
  if (!x) return null;
  let h = +x[1];
  const ap = (x[3] || '').toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return [h, +x[2]];
}

function events(): Ev[] {
  const s = me(), now = Date.now(), out: Ev[] = [];
  db.iv.forEach((i: Interview) => {
    const a = db.apps.find(x => x.id == i.a);
    if (!a) return;
    const j = job(a.j), c = co(j.c), d = new Date(i.at);
    out.push({id: 'i' + i.id, kind: 'interview', key: keyOf(d), at: i.at, title: i.r, sub: `${j.t} · ${c.n}`,
      time: d.toLocaleTimeString('en-IN', {hour: 'numeric', minute: '2-digit'}), place: i.lc, mode: i.md, ref: i.id, past: i.at < now});
  });
  db.dr.forEach((d: Drive) => {
    const c = co(d.c), t = parseTime(d.tm), when = new Date(d.dt + 'T00:00:00');
    if (t) when.setHours(t[0], t[1]);
    out.push({id: 'd' + d.id, kind: 'drive', key: d.dt, at: +when, title: d.t, sub: c?.n || 'Placement drive', time: d.tm,
      place: d.vn, mode: d.md, ref: d.id, badge: db.dg.includes(d.id) ? 'Registered' : '', past: d.dt < todayKey()});
  });
  db.jobs.forEach(j => {
    if (left(j.dl) < 0 || db.apps.some(a => a.j == j.id)) return;
    if (!db.sv.includes(j.id) && !elig(s, j).ok) return;
    const c = co(j.c);
    out.push({id: 'j' + j.id, kind: 'deadline', key: j.dl, at: +new Date(j.dl + 'T23:59:00'), title: `Apply by: ${j.t}`, sub: c?.n || '',
      time: '', place: j.l, mode: '', ref: j.id, badge: db.sv.includes(j.id) ? 'Saved' : '', past: false});
  });
  return out.sort((a, b) => a.at - b.at);
}

/* ================================================================ calendar state + renderers */
const cal = {y: 0, m: 0, sel: '', f: {interview: true, drive: true, deadline: true} as Record<Kind, boolean>};
const KIND_LABEL: Record<Kind, string> = {interview: 'Interviews', drive: 'Drives', deadline: 'Deadlines'};
const KIND_ICON: Record<Kind, string> = {interview: I.users, drive: I.flag, deadline: I.clock};

const visible = () => events().filter(e => cal.f[e.kind]);

function eventCard(e: Ev) {
  const online = /online|phone|hybrid/i.test(e.mode);
  const joinable = isUrl(e.place);
  const when = e.kind === 'deadline' ? `Closes ${fd(e.key)}` : [fd(e.key), e.time].filter(Boolean).join(' · ');
  const drive = e.kind === 'drive' ? db.dr.find(d => d.id == e.ref) : null;
  const registered = drive && db.dg.includes(drive.id);
  const open = drive && todayKey() <= (drive.rb || drive.dt);
  const okDept = drive && (!drive.d.length || drive.d.includes(me().d));
  let action = '';
  if (drive && !e.past) {
    action = registered
      ? (open ? `<button class="btn sm dn" data-a="drUn" data-id="${drive.id}">Cancel registration</button>` : '<span class="b selected">Registered</span>')
      : !okDept ? `<span class="xp-note">Not open to ${esc(me().d)}</span>`
        : open ? `<button class="btn fill sm" data-a="drReg" data-id="${drive.id}">Register</button>`
          : '<span class="b inactive">Registration closed</span>';
  }
  if (e.kind === 'deadline') action = `<a class="btn sm" href="#/job/${e.ref}">View job</a>`;
  return `<article class="xp-ev k-${e.kind} ${e.past ? 'past' : ''}">
    <span class="xp-ev-ic">${svg(KIND_ICON[e.kind])}</span>
    <div class="xp-ev-b">
      <div class="xp-ev-h"><h4>${esc(e.title)}</h4>${e.badge && e.kind !== 'drive' ? `<span class="b applied">${esc(e.badge)}</span>` : ''}${e.past && e.kind !== 'deadline' ? '<span class="b inactive">Completed</span>' : ''}</div>
      <p>${esc(e.sub)}</p>
      <div class="xp-ev-m"><span>${svg(I.cal)}${esc(when)}</span>${e.place ? `<span>${svg(online ? I.video : I.pin)}${joinable ? `<a href="${esc(e.place)}" target="_blank" rel="noopener">Join link</a>` : esc(e.place)}</span>` : ''}${e.mode ? `<span class="xp-chip">${esc(e.mode)}</span>` : ''}</div>
      ${drive && drive.ds ? `<p class="xp-ev-d">${esc(drive.ds)}</p>` : ''}
    </div>
    <div class="xp-ev-a">${action}${e.kind !== 'deadline' && !e.past ? `<button class="xp-ics" data-a="ics" data-id="${e.id}" aria-label="Add to my calendar" title="Add to my calendar">${svg(I.down)}</button>` : ''}</div>
  </article>`;
}

function monthHtml() {
  const first = new Date(cal.y, cal.m, 1), start = new Date(cal.y, cal.m, 1 - first.getDay());
  const byDay = new Map<string, Kind[]>();
  visible().forEach(e => { const l = byDay.get(e.key) || []; if (!l.includes(e.kind)) l.push(e.kind); byDay.set(e.key, l); });
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), k = keyOf(d), kinds = byDay.get(k) || [];
    cells += `<button type="button" class="xp-day ${d.getMonth() !== cal.m ? 'out' : ''} ${k === todayKey() ? 'today' : ''} ${k === cal.sel ? 'sel' : ''}" data-a="calDay" data-k="${k}" aria-label="${d.toDateString()}${kinds.length ? ', ' + kinds.length + ' event type(s)' : ''}"><b>${d.getDate()}</b><span>${kinds.map(x => `<i class="k-${x}"></i>`).join('')}</span></button>`;
  }
  return `<div class="xp-cal-h"><h3>${MONTHS[cal.m]} <small>${cal.y}</small></h3><div class="xp-cal-nav"><button class="ib" data-a="calPrev" aria-label="Previous month">${svg('<path d="m15 5-7 7 7 7"/>')}</button><button class="btn sm" data-a="calToday">Today</button><button class="ib" data-a="calNext" aria-label="Next month">${svg(I.chev)}</button></div></div>
  <div class="xp-wk">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(x => `<span>${x}</span>`).join('')}</div>
  <div class="xp-grid">${cells}</div>
  <div class="xp-legend">${(Object.keys(KIND_LABEL) as Kind[]).map(k => `<button type="button" class="xp-lg k-${k} ${cal.f[k] ? 'on' : ''}" data-a="calFilter" data-k="${k}" aria-pressed="${cal.f[k]}"><i></i>${KIND_LABEL[k]}</button>`).join('')}</div>`;
}

function dayHtml() {
  const list = visible().filter(e => e.key === cal.sel);
  const label = cal.sel === todayKey() ? 'Today' : fd(cal.sel);
  return `<h3>${esc(label)}<small>${list.length ? `${list.length} event${list.length > 1 ? 's' : ''}` : ''}</small></h3>${list.length ? m(list, eventCard)
    : `<div class="xp-empty">${svg(I.cal)}<b>Nothing scheduled</b><p>Pick another date, or check the upcoming list below.</p></div>`}`;
}

function upcomingHtml() {
  const now = Date.now(), list = visible().filter(e => !e.past && e.at >= now - 36e5 && e.kind !== 'deadline').slice(0, 6);
  return list.length ? m(list, eventCard) : `<div class="xp-empty">${svg(I.cal)}<b>No upcoming interviews or drives</b><p>When the placement cell schedules one for you, it will appear here.</p></div>`;
}

function prepHtml() {
  const next = events().find(e => e.kind === 'interview' && !e.past);
  if (!next) return '';
  const iv = db.iv.find(i => 'i' + i.id == next.id)!, a = db.apps.find(x => x.id == iv.a)!, j = job(a.j), e = elig(me(), j);
  const days = Math.max(0, Math.ceil((next.at - Date.now()) / 864e5));
  const steps = [
    `Read the job description for <b>${esc(j.t)}</b> once more and note 3 projects that match it.`,
    e.miss.length ? `Revise these skills the role asks for: <b>${e.miss.map(esc).join(', ')}</b>.` : 'You match every listed skill. Practise explaining each with one real example.',
    /online|phone/i.test(next.mode) ? 'Test your internet, camera and microphone, and keep a quiet room ready.' : 'Carry two printed resumes, your college ID and certificates.',
    'Prepare a 60 second introduction and two questions to ask the interviewer.',
  ];
  return `<section class="pn xp-prep"><div class="xp-prep-h"><span class="xp-pill">${days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`}</span><h3>Get ready for ${esc(next.title)}</h3><p class="mu">${esc(next.sub)}</p></div><ol class="xp-steps">${m(steps, s => `<li>${s}</li>`)}</ol><a class="btn sm" href="#/resources">Open interview resources</a></section>`;
}

function drivesHtml() {
  const t = todayKey(), up = db.dr.filter(d => d.dt >= t), past = db.dr.filter(d => d.dt < t).slice(-3).reverse();
  const card = (d: Drive) => {
    const c = co(d.c), reg = db.dg.includes(d.id), open = t <= (d.rb || d.dt), ok = !d.d.length || d.d.includes(me().d), isPast = d.dt < t;
    const act = isPast ? '<span class="b inactive">Completed</span>' : reg ? (open ? `<button class="btn sm dn" data-a="drUn" data-id="${d.id}">Cancel</button>` : '<span class="b selected">Registered</span>')
      : !ok ? '<span class="xp-note">Not for your department</span>' : open ? `<button class="btn fill sm" data-a="drReg" data-id="${d.id}">Register</button>` : '<span class="b inactive">Closed</span>';
    return `<article class="xp-drive ${isPast ? 'past' : ''}">${logo(c)}<div class="xp-drive-b"><h4>${esc(d.t)}</h4><p>${esc(c?.n || '')}</p><div class="xp-ev-m"><span>${svg(I.cal)}${fd(d.dt)}${d.tm ? ' · ' + esc(d.tm) : ''}</span>${d.vn ? `<span>${svg(I.pin)}${esc(d.vn)}</span>` : ''}<span class="xp-chip">${esc(d.md)}</span></div>${reg && !isPast ? '<span class="b selected xp-reg">You are registered</span>' : ''}${!isPast && d.rb && !reg ? `<small class="mu">Register by ${fd(d.rb)}</small>` : ''}</div><div class="xp-drive-a">${act}</div></article>`;
  };
  return up.length || past.length ? m(up, card) + (past.length ? `<p class="xp-sub">Recently completed</p>` + m(past, card) : '')
    : `<div class="xp-empty">${svg(I.flag)}<b>No drives announced yet</b><p>Placement drives posted by the admin will show up here.</p></div>`;
}

function refresh() {
  const w = $('#cal-wrap'); if (!w) return;
  w.innerHTML = monthHtml();
  $('#cal-day').innerHTML = dayHtml();
  $('#xp-up').innerHTML = upcomingHtml();
  $('#xp-drives').innerHTML = drivesHtml();
}

function stat(icon: string, n: string | number, l: string, c: string) {
  return `<div class="xp-stat ${c}"><span>${svg(icon)}</span><div><b>${n}</b><small>${l}</small></div></div>`;
}

export function renderInterviews() {
  const now = new Date();
  cal.y = now.getFullYear(); cal.m = now.getMonth(); cal.sel = todayKey();
  cal.f = {interview: true, drive: true, deadline: true};
  const ev = events(), nextIv = ev.find(e => e.kind === 'interview' && !e.past);
  const weekAhead = ev.filter(e => !e.past && e.kind !== 'deadline' && e.at < Date.now() + 7 * 864e5).length;
  const nextText = nextIv ? (() => { const d = Math.ceil((nextIv.at - Date.now()) / 864e5); return d <= 0 ? 'Today' : d === 1 ? 'Tomorrow' : `${d} days`; })() : '-';
  return `<div class="xp-page">
  ${head('Interviews & Calendar', 'Your interviews, campus drives and application deadlines in one place')}
  <div class="xp-stats">${stat(I.users, ev.filter(e => e.kind === 'interview' && !e.past).length, 'Upcoming interviews', 'p')}${stat(I.flag, db.dg.filter(id => db.dr.some(d => d.id == id && d.dt >= todayKey())).length, 'Drives registered', 'g')}${stat(I.clock, nextText, 'Next interview in', 'o')}${stat(I.cal, weekAhead, 'Events this week', 'b')}</div>
  <div class="xp-split">
    <section class="pn xp-calbox"><div id="cal-wrap">${monthHtml()}</div></section>
    <section class="pn xp-day-panel" id="cal-day">${dayHtml()}</section>
  </div>
  ${prepHtml()}
  <div class="xp-split two">
    <section class="xp-col"><div class="xp-col-h"><h3>Upcoming interviews & drives</h3></div><div id="xp-up">${upcomingHtml()}</div></section>
    <section class="xp-col"><div class="xp-col-h"><h3>Placement drives</h3><span class="mu">Register to get updates</span></div><div id="xp-drives">${drivesHtml()}</div></section>
  </div></div>`;
}

/* ---- calendar actions (they only redraw the calendar, so the page does not jump to the top) */
A.calPrev = () => { const d = new Date(cal.y, cal.m - 1, 1); cal.y = d.getFullYear(); cal.m = d.getMonth(); refresh(); };
A.calNext = () => { const d = new Date(cal.y, cal.m + 1, 1); cal.y = d.getFullYear(); cal.m = d.getMonth(); refresh(); };
A.calToday = () => { const n = new Date(); cal.y = n.getFullYear(); cal.m = n.getMonth(); cal.sel = todayKey(); refresh(); };
A.calDay = (d: any) => {
  cal.sel = d.k;
  const dt = new Date(d.k + 'T00:00:00');
  if (dt.getMonth() !== cal.m) { cal.y = dt.getFullYear(); cal.m = dt.getMonth(); }
  refresh();
  if (matchMedia('(max-width:900px)').matches) $('#cal-day')?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
};
A.calFilter = (d: any) => { cal.f[d.k as Kind] = !cal.f[d.k as Kind]; refresh(); };

A.drReg = async (d: any) => {
  if (await call('POST', `/student/drives/${d.id}/register`, undefined, 'You are registered for this drive', false)) refresh();
};
A.drUn = (d: any) => ask('Cancel your registration for this drive?', async () => {
  if (await call('DELETE', `/student/drives/${d.id}/register`, undefined, 'Registration cancelled', false)) refresh();
});

A.ics = (d: any) => {
  const e = events().find(x => x.id == d.id);
  if (!e) return;
  const start = new Date(e.at), end = new Date(e.at + (e.kind === 'drive' ? 2 : 1) * 36e5);
  const f = (x: Date) => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
  const t = (s: string) => s.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CareerTrack//EN', 'BEGIN:VEVENT', `UID:${e.id}@careertrack`, `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(start)}`, `DTEND:${f(end)}`, `SUMMARY:${t(e.title)} - ${t(e.sub)}`, `LOCATION:${t(e.place)}`, 'BEGIN:VALARM', 'TRIGGER:-PT60M', 'ACTION:DISPLAY', 'DESCRIPTION:Starts in 1 hour', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], {type: 'text/calendar'}));
  a.download = 'careertrack-event.ics';
  document.body.append(a); a.click(); a.remove();
  toast('Added to a calendar file. Open it to save the reminder.');
};

/* ================================================================ company directory */
let coSort = 'jobs';
const openJobs = (c: Company) => db.jobs.filter(j => j.c == c.id && left(j.dl) >= 0);

function companyList() {
  const q = (FV.q || '').toLowerCase().trim();
  const list = db.cos.filter(c => c.s !== 'Inactive' && (!q || `${c.n} ${c.tg} ${c.ab}`.toLowerCase().includes(q) || db.jobs.some(j => j.c == c.id && `${j.t} ${j.cat}`.toLowerCase().includes(q))))
    .filter(c => FV.show !== 'hiring' || openJobs(c).length)
    .sort((a, b) => coSort === 'name' ? a.n.localeCompare(b.n) : openJobs(b).length - openJobs(a).length || a.n.localeCompare(b.n));
  if (!list.length) return `<div class="xp-empty">${svg(I.job)}<b>No companies match</b><p>Try a different name or clear the filters.</p></div>`;
  return `<div class="xp-cos">${m(list, c => {
    const n = openJobs(c).length, applied = db.apps.filter(a => job(a.j)?.c == c.id).length;
    return `<a class="xp-co" href="#/companies/${c.id}">${logo(c, 'xp-logo lg')}<div class="xp-co-b"><h4>${esc(c.n)}</h4><p>${esc(c.tg || 'Hiring partner')}</p></div>
      <div class="xp-co-m"><span class="${n ? 'hot' : ''}">${n ? `${n} open role${n > 1 ? 's' : ''}` : 'No open roles'}</span>${applied ? `<span class="b applied">Applied</span>` : ''}</div>
      <div class="xp-co-f">${c.em ? `<span>${svg(I.users)}${esc(c.em)}</span>` : ''}${c.ct ? `<span>${svg(I.globe)}${esc(c.ct)} countries</span>` : ''}<em>${svg(I.chev)}</em></div></a>`;
  })}</div>`;
}

function companyDetail(id: string) {
  const c = db.cos.find(x => x.id == +id);
  if (!c) return `<div class="e404"><b>404</b><h2>Company not found</h2><a class="btn fill" href="#/companies">All companies</a></div>`;
  const jobs = openJobs(c), s = me(), t = todayKey();
  const drives = db.dr.filter(d => d.c == c.id && d.dt >= t);
  const hist = db.jobs.filter(j => j.c == c.id && left(j.dl) < 0).length;
  return `<div class="xp-page"><a class="mu xp-back" href="#/companies">← All companies</a>
  <section class="pn xp-cohead">${logo(c, 'xp-logo xl')}<div class="xp-cohead-b"><h1>${esc(c.n)}</h1><p>${esc(c.tg || 'Hiring partner of the placement cell')}</p>
    <div class="xp-ev-m">${c.em ? `<span>${svg(I.users)}${esc(c.em)} employees</span>` : ''}${c.ct ? `<span>${svg(I.globe)}${esc(c.ct)} countries</span>` : ''}${c.w ? `<span>${svg(I.link)}<a href="${esc(c.w)}" target="_blank" rel="noopener">Website</a></span>` : ''}</div></div></section>
  <div class="xp-stats three">${stat(I.job, jobs.length, 'Open roles', 'p')}${stat(I.flag, drives.length, 'Upcoming drives', 'g')}${stat(I.clock, hist, 'Past openings', 'o')}</div>
  <div class="xp-split two"><section class="pn"><h3>About ${esc(c.n)}</h3><p class="xp-about">${esc(c.ab || 'The placement cell has not added a company description yet.')}</p></section>
  <section class="pn"><h3>Upcoming drives</h3>${drives.length ? m(drives, d => `<div class="xp-mini"><b>${esc(d.t)}</b><span>${fd(d.dt)}${d.tm ? ' · ' + esc(d.tm) : ''}</span></div>`) + '<a class="btn sm" href="#/interviews">Open calendar</a>' : '<p class="mu">No drives announced for this company right now.</p>'}</section></div>
  <h3 class="xp-h">Open roles</h3>
  ${jobs.length ? `<div class="xp-jobs">${m(jobs, j => {
    const e = elig(s, j), a = db.apps.find(x => x.j == j.id && x.s == s.id), r = left(j.dl);
    return `<a class="xp-job" href="#/job/${j.id}"><div><h4>${esc(j.t)}</h4><p>${esc(j.l)} · ${esc(j.ty)} · ${esc(j.pk)}</p><div class="xp-tags">${m(j.sk.slice(0, 5), k => `<span class="${s.sk.some(x => x.toLowerCase() == k.toLowerCase()) ? 'ok' : ''}">${esc(k)}</span>`)}</div></div>
      <div class="xp-job-r"><b>${e.m}%</b><small>skill match</small>${a ? `<span class="b applied">${esc(a.st)}</span>` : e.ok ? `<span class="b selected">Eligible</span>` : '<span class="b inactive">Not eligible</span>'}<small class="mu">${r === 0 ? 'Last day' : r + ' day' + (r > 1 ? 's' : '') + ' left'}</small></div></a>`;
  })}</div>` : `<div class="xp-empty">${svg(I.job)}<b>No open roles right now</b><p>You will get a notification when ${esc(c.n)} posts a new job.</p></div>`}</div>`;
}

export function renderCompanies(id?: string) {
  if (id) return companyDetail(id);
  coSort = 'jobs';
  ui.LF = companyList;
  const active = db.cos.filter(c => c.s !== 'Inactive'), hiring = active.filter(c => openJobs(c).length).length;
  return `<div class="xp-page">${head('Company Directory', 'Explore the companies that recruit from your campus')}
  <div class="xp-stats three">${stat(I.job, active.length, 'Hiring partners', 'p')}${stat(I.flag, hiring, 'Hiring right now', 'g')}${stat(I.clock, db.jobs.filter(j => left(j.dl) >= 0).length, 'Open roles', 'o')}</div>
  <div class="xp-bar"><div class="xp-search">${svg('<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>')}<input class="fl" name="q" type="search" placeholder="Search company, role or category" value="${esc(FV.q)}" aria-label="Search companies"></div>
  <div class="xp-seg" role="group" aria-label="Filter"><button class="fl on" data-n="show" data-v="" type="button">All</button><button class="fl" data-n="show" data-v="hiring" type="button">Hiring now</button></div></div>
  <div id="lst">${companyList()}</div></div>`;
}
