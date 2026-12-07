/* New admin pages: Interview Schedule, Placement Drives, Placed Students, Activity Log. */
import {$, esc, m, db, api, call, ok, co, job, stu, avatar, fd, ago, left, pkmax, offer, fld, sel, head, modal, ask, toast, media, FV, ui, A, DEPTS} from './core';
import type {Drive, Student} from './types';

export const svg = (p: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="8" r="3.5"/><path d="M21 21v-2a4 4 0 0 0-3-3.9M16 4.2a3.5 3.5 0 0 1 0 6.6"/>',
  cal: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M8 2v4m8-4v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flag: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
  trend: '<path d="m3 17 6-6 4 4 8-9M14 6h7v7"/>',
  build: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M15 9h3a2 2 0 0 1 2 2v10M2 21h20M8 7h3M8 11h3M8 15h3"/>',
  dl: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
};

export const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (t: number | Date) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const todayKey = () => dayKey(Date.now());
const isUrl = (s: string) => /^https?:\/\//i.test((s || '').trim());
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const hhmm = (t: number) => new Date(t).toLocaleTimeString('en-IN', {hour: 'numeric', minute: '2-digit'});

export function dayLabel(key: string) {
  const t = new Date(key + 'T00:00:00'), diff = Math.round((+t - +new Date(todayKey() + 'T00:00:00')) / 864e5);
  const base = t.toLocaleDateString('en-IN', {weekday: 'long', day: 'numeric', month: 'short'});
  return diff === 0 ? `Today, ${base}` : diff === 1 ? `Tomorrow, ${base}` : diff === -1 ? `Yesterday, ${base}` : base;
}

export function download(name: string, rows: (string | number)[][]) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')], {type: 'text/csv'}));
  a.download = name; document.body.append(a); a.click(); a.remove();
}

export const stat = (icon: string, n: string | number, l: string, c: string) =>
  `<div class="xa-stat ${c}"><span>${svg(icon)}</span><div><b>${n}</b><small>${l}</small></div></div>`;
export const empty = (t: string, s: string, icon = I.cal) => `<div class="xa-empty">${svg(icon)}<b>${t}</b><p>${s}</p></div>`;
export const logo = (c: {lg?: string; n?: string} | undefined) => c && c.lg ? `<span class="xa-logo"><img src="${esc(media(c.lg))}" alt=""></span>` : `<span class="xa-logo ph">${esc((c?.n || '?')[0].toUpperCase())}</span>`;

/* ================================================================ INTERVIEW SCHEDULE */
interface Row { id: number; at: number; round: string; mode: string; loc: string; app: number; student: Student; jobTitle: string; company: string; past: boolean; }
const rows = (): Row[] => db.iv.map(i => {
  const a = db.apps.find(x => x.id == i.a), s = a && stu(a.s), j = a && job(a.j);
  return a && s && j ? {id: i.id, at: i.at, round: i.r, mode: i.md, loc: i.lc, app: a.id, student: s, jobTitle: j.t, company: co(j.c)?.n || '', past: i.at < Date.now()} : null;
}).filter(Boolean) as Row[];

function interviewList() {
  const q = (FV.q || '').toLowerCase().trim(), when = FV.when === undefined ? 'upcoming' : FV.when, mode = FV.md || '';
  const list = rows().filter(r => (when === 'all' || (when === 'past' ? r.past : !r.past)) && (!mode || r.mode === mode)
    && (!q || `${r.student.n} ${r.jobTitle} ${r.company} ${r.round}`.toLowerCase().includes(q)))
    .sort((a, b) => when === 'past' ? b.at - a.at : a.at - b.at);
  if (!list.length) return empty('No interviews here', when === 'upcoming' ? 'Schedule one from here or from the Applications page.' : 'Nothing matches these filters.');
  const groups = new Map<string, Row[]>();
  list.forEach(r => { const k = dayKey(r.at); groups.set(k, [...(groups.get(k) || []), r]); });
  return [...groups].map(([k, items]) => `<section class="xa-day"><h3>${esc(dayLabel(k))}<small>${items.length} interview${items.length > 1 ? 's' : ''}</small></h3>
    ${m(items, r => `<article class="xa-row ${r.past ? 'past' : ''}"><time><b>${hhmm(r.at)}</b><small>${esc(r.mode)}</small></time>
      <div class="xa-who">${avatar(r.student)}<div><a href="#/student/${r.student.id}"><b>${esc(r.student.n)}</b></a><span>${esc(r.student.d)}</span></div></div>
      <div class="xa-what"><b>${esc(r.jobTitle)}</b><span>${esc(r.company)} · <em class="xa-rd">${esc(r.round)}</em></span></div>
      <div class="xa-where">${r.loc ? `<span>${svg(/online|phone/i.test(r.mode) ? I.video : I.pin)}${isUrl(r.loc) ? `<a href="${esc(r.loc)}" target="_blank" rel="noopener">Meeting link</a>` : esc(r.loc)}</span>` : '<span class="mu">No location added</span>'}</div>
      <div class="xa-acts"><button class="btn sm" data-a="ivEdit" data-id="${r.id}">Reschedule</button><button class="ib dn" data-a="ivDel" data-id="${r.id}" aria-label="Cancel interview" title="Cancel interview">${svg(I.trash)}</button></div></article>`)}</section>`).join('');
}

export function renderInterviews() {
  FV.when = 'upcoming'; ui.LF = interviewList;
  const all = rows(), now = Date.now(), tk = todayKey();
  const today = all.filter(r => dayKey(r.at) === tk).length, week = all.filter(r => !r.past && r.at < now + 7 * 864e5).length;
  return `<div class="xa-page">${head('Interview Schedule', 'Every interview across all applications, grouped by day',
    `<button class="btn fill" data-a="ivNew">${svg(I.plus)}Schedule interview</button>`)}
  <div class="xa-stats">${stat(I.clock, today, 'Today', 'p')}${stat(I.cal, week, 'Next 7 days', 'b')}${stat(I.users, all.filter(r => !r.past).length, 'Upcoming', 'g')}${stat(I.trend, all.filter(r => r.past).length, 'Completed', 'o')}</div>
  <div class="xa-bar"><div class="xa-search">${svg(I.search)}<input class="fl" name="q" type="search" placeholder="Search interviews" aria-label="Search interviews"></div>
    <div class="xa-seg" role="group" aria-label="When"><button class="fl on" data-n="when" data-v="upcoming" type="button">Upcoming</button><button class="fl" data-n="when" data-v="past" type="button">Past</button><button class="fl" data-n="when" data-v="all" type="button">All</button></div>
    <select class="fl" name="md" aria-label="Mode"><option value="">All modes</option><option>On-campus</option><option>Online</option><option>Phone</option></select></div>
  <div id="lst">${interviewList()}</div></div>`;
}

const ivForm = (r?: Row) => {
  const d = r ? new Date(r.at) : new Date(Date.now() + 864e5);
  return `<div class="fg2">${fld('Round name', 'r', r?.round || 'Interview', 'text', 'maxlength="60" required')}${fld('Date', 'date', dayKey(d), 'date', 'required')}${fld('Time', 'time', r ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '10:00', 'time', 'required')}${sel('Mode', 'md', ['On-campus', 'Online', 'Phone'], r?.mode || 'On-campus')}${fld('Location / meeting link', 'lc', r?.loc || '', 'text', 'maxlength="120" placeholder="Room or meeting link"')}</div>`;
};

A.ivNew = () => {
  const open = db.apps.filter(a => !['Rejected', 'Closed'].includes(a.st) && stu(a.s) && job(a.j));
  if (!open.length) return toast('There are no open applications to schedule an interview for.');
  const label = (a: any) => `${stu(a.s).n} - ${job(a.j).t} (${co(job(a.j).c)?.n || ''}) - ${a.st}`;
  modal('Schedule interview', `<p class="mu">The student is notified and the application moves to the Interview stage.</p><label>Application<select name="app" required>${m(open, a => `<option value="${a.id}">${esc(label(a))}</option>`)}</select></label>${ivForm()}`,
    async v => ok(await call('POST', `/admin/applications/${v.app}/interviews`, {at: new Date(`${v.date}T${v.time}`).toISOString(), r: v.r, md: v.md, lc: v.lc}, 'Interview scheduled')), 'Schedule');
};
A.ivEdit = (d: any) => {
  const r = rows().find(x => x.id == d.id); if (!r) return;
  modal('Reschedule interview', `<p class="mu">${esc(r.student.n)} for ${esc(r.jobTitle)} at ${esc(r.company)}. They will get a notification.</p>${ivForm(r)}`,
    async v => ok(await call('PUT', `/admin/interviews/${d.id}`, {at: new Date(`${v.date}T${v.time}`).toISOString(), r: v.r, md: v.md, lc: v.lc}, 'Interview updated')), 'Save changes');
};
A.ivDel = (d: any) => ask('Cancel this interview? The student will be notified.', () => call('DELETE', `/admin/interviews/${d.id}`, undefined, 'Interview cancelled'));

/* ================================================================ PLACEMENT DRIVES */
const to24 = (tm: string) => {
  const x = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec((tm || '').trim());
  if (!x) return '';
  let h = +x[1]; const ap = (x[3] || '').toUpperCase();
  if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0;
  return `${pad(h)}:${x[2]}`;
};
const to12 = (v: string) => { if (!v) return ''; const [h, mi] = v.split(':').map(Number); return `${h % 12 || 12}:${pad(mi)} ${h < 12 ? 'AM' : 'PM'}`; };
const driveState = (d: Drive) => d.st === 'Cancelled' ? 'cancelled' : d.dt < todayKey() ? 'past' : 'upcoming';

function driveList() {
  const q = (FV.q || '').toLowerCase().trim(), when = FV.when === undefined ? 'upcoming' : FV.when;
  const list = db.dr.filter(d => (when === 'all' || driveState(d) === when) && (!q || `${d.t} ${co(d.c)?.n || ''} ${d.vn}`.toLowerCase().includes(q)))
    .sort((a, b) => when === 'past' ? b.dt.localeCompare(a.dt) : a.dt.localeCompare(b.dt));
  if (!list.length) return empty('No drives here', when === 'upcoming' ? 'Schedule a campus drive and eligible students are notified instantly.' : 'Nothing matches these filters.', I.flag);
  return `<div class="xa-drives">${m(list, d => {
    const c = co(d.c), t = new Date(d.dt + 'T00:00:00'), st = driveState(d), n = d.rg || 0;
    const target = db.st.filter(s => s.ob && (!d.d.length || d.d.includes(s.d))).length;
    return `<article class="xa-drive ${st}"><div class="xa-date"><b>${t.getDate()}</b><span>${MONTHS[t.getMonth()]}</span></div>
      <div class="xa-drive-b"><div class="xa-drive-h"><h4>${esc(d.t)}</h4>${st === 'cancelled' ? '<span class="b rejected">Cancelled</span>' : st === 'past' ? '<span class="b closed">Completed</span>' : '<span class="b selected">Scheduled</span>'}</div>
        <p class="xa-co">${logo(c)}${esc(c?.n || 'Unknown company')}</p>
        <div class="xa-meta"><span>${svg(I.clock)}${esc(d.tm || 'Time not set')}</span><span>${svg(I.pin)}${esc(d.vn || 'Venue not set')}</span><span class="xa-chip">${esc(d.md)}</span></div>
        <div class="xa-depts">${d.d.length ? m(d.d, x => `<i>${esc(x)}</i>`) : '<i class="all">All departments</i>'}</div>
        <div class="xa-reg"><div><b>${n}</b> registered <small>of ${target} eligible</small></div><u><s style="width:${target ? Math.min(100, Math.round(n / target * 100)) : 0}%"></s></u></div></div>
      <div class="xa-drive-a"><button class="btn sm" data-a="drRegs" data-id="${d.id}">Registrations</button><button class="ib" data-a="drEdit" data-id="${d.id}" aria-label="Edit drive" title="Edit">${svg(I.edit)}</button><button class="ib dn" data-a="drDel" data-id="${d.id}" aria-label="Delete drive" title="Delete">${svg(I.trash)}</button></div></article>`;
  })}</div>`;
}

export function renderDrives() {
  FV.when = 'upcoming'; ui.LF = driveList;
  const up = db.dr.filter(d => driveState(d) === 'upcoming');
  return `<div class="xa-page">${head('Placement Drives', 'Announce campus drives and track student registrations', `<button class="btn fill" data-a="drNew">${svg(I.plus)}Schedule drive</button>`)}
  <div class="xa-stats">${stat(I.flag, up.length, 'Upcoming drives', 'p')}${stat(I.users, db.dreg.length, 'Total registrations', 'g')}${stat(I.build, new Set(db.dr.map(d => d.c)).size, 'Companies', 'b')}${stat(I.clock, db.dr.filter(d => driveState(d) === 'past').length, 'Completed', 'o')}</div>
  <div class="xa-bar"><div class="xa-search">${svg(I.search)}<input class="fl" name="q" type="search" placeholder="Search drive, company or venue" aria-label="Search drives"></div>
    <div class="xa-seg" role="group" aria-label="Status"><button class="fl on" data-n="when" data-v="upcoming" type="button">Upcoming</button><button class="fl" data-n="when" data-v="past" type="button">Past</button><button class="fl" data-n="when" data-v="cancelled" type="button">Cancelled</button><button class="fl" data-n="when" data-v="all" type="button">All</button></div></div>
  <div id="lst">${driveList()}</div></div>`;
}

const driveForm = (d?: Drive) => `<div class="fg2">
  <label>Company<select name="c" required>${m(db.cos, c => `<option value="${c.id}" ${d && d.c == c.id ? 'selected' : ''}>${esc(c.n)}</option>`)}</select></label>
  ${fld('Drive title', 't', d?.t || '', 'text', 'maxlength="140" required placeholder="Pre-placement talk"')}
  ${fld('Date', 'dt', d?.dt || dayKey(Date.now() + 7 * 864e5), 'date', 'required')}${fld('Start time', 'tm', to24(d?.tm || '10:00 AM'), 'time')}
  ${fld('Venue or meeting link', 'vn', d?.vn || '', 'text', 'maxlength="160" placeholder="Seminar Hall A"')}${sel('Mode', 'md', ['On-campus', 'Online', 'Hybrid'], d?.md || 'On-campus')}
  ${fld('Register by (optional)', 'rb', d?.rb || '', 'date')}${d ? sel('Status', 'st', ['Scheduled', 'Cancelled'], d.st) : ''}</div>
  <fieldset class="xa-deps"><legend>Open to departments <small>(none selected = everyone)</small></legend>${m(DEPTS, x => `<label class="xa-ck"><input type="checkbox" name="dep" value="${esc(x)}" ${d?.d.includes(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`)}</fieldset>
  <label>Description<textarea name="ds" rows="3" maxlength="1200" placeholder="What students should expect, documents to carry, rounds...">${esc(d?.ds || '')}</textarea></label>`;

const drivePayload = (v: any, f: HTMLFormElement) => ({
  c: +v.c, t: v.t, dt: v.dt, tm: to12(v.tm), vn: v.vn, md: v.md, rb: v.rb || '', ds: v.ds, st: v.st || 'Scheduled',
  d: [...f.querySelectorAll<HTMLInputElement>('input[name=dep]:checked')].map(x => x.value),
});

A.drNew = () => {
  if (!db.cos.length) return toast('Add a company first.');
  modal('Schedule placement drive', driveForm(), async (v, f) => {
    const r = await call('POST', '/admin/drives', drivePayload(v, f));
    if (r) toast(`Drive scheduled. ${r.notified} student${r.notified == 1 ? '' : 's'} notified.`);
    return ok(r);
  }, 'Schedule drive');
};
A.drEdit = (d: any) => {
  const x = db.dr.find(y => y.id == d.id); if (!x) return;
  modal('Edit drive', driveForm(x), async (v, f) => ok(await call('PUT', `/admin/drives/${d.id}`, drivePayload(v, f), 'Drive updated')), 'Save changes');
};
A.drDel = (d: any) => ask('Delete this drive and all its registrations?', () => call('DELETE', `/admin/drives/${d.id}`, undefined, 'Drive deleted'));
A.drRegs = (d: any) => {
  const x = db.dr.find(y => y.id == d.id); if (!x) return;
  const regs = db.dreg.filter(r => r.d == x.id).map(r => ({r, s: stu(r.s)})).filter(z => z.s);
  const w = document.createElement('div');
  modal(`Registrations: ${esc(x.t)}`, regs.length ? `<div class="xa-regs">${m(regs, ({r, s}) => `<div>${avatar(s)}<span><b>${esc(s.n)}</b><small>${esc(s.d)} · ${esc(s.e)}</small></span><em>${ago(r.at)}</em></div>`)}</div>`
    : empty('No registrations yet', 'Students can register from their calendar page.', I.users), async () => {
    if (!regs.length) return; download(`drive-${x.id}-registrations.csv`, [['Name', 'Email', 'Phone', 'Department', 'Percentage'], ...regs.map(({s}) => [s.n, s.e, s.ph, s.d, s.pct])]); return false;
  }, regs.length ? 'Download CSV' : 'Close');
  void w;
};

/* ================================================================ PLACED STUDENTS */
interface Offer { aid: number; of: any; s: Student; company: string; role: string; pkg: number; pk: string; at: string; }
const offers = (): Offer[] => db.apps.filter(a => a.st === 'Selected').map(a => {
  const s = stu(a.s), j = job(a.j); if (!s || !j) return null;
  const ev = a.h.slice().reverse().find(h => h.st === 'Selected');
  return {aid: a.id, of: (a as any).of, s, company: co(j.c)?.n || '', role: j.t, pkg: pkmax(j.pk), pk: j.pk, at: ev?.dt || a.dt};
}).filter(Boolean).sort((a: any, b: any) => +new Date(b.at) - +new Date(a.at)) as Offer[];

function placedList() {
  const q = (FV.q || '').toLowerCase().trim(), dep = FV.d || '', cp = FV.co || '', tab = FV.tab || 'placed';
  if (tab === 'pending') {
    const done = new Set(offers().map(o => o.s.id));
    const list = db.st.filter(s => s.ob && !done.has(s.id) && (!dep || s.d === dep) && (!q || `${s.n} ${s.e}`.toLowerCase().includes(q)));
    if (!list.length) return empty('Everyone here is placed', 'No pending students match these filters.', I.award);
    return `<div class="xa-tw"><table class="xa-t"><thead><tr><th>Student</th><th>Department</th><th>Score</th><th>Applications</th><th>Skills</th><th></th></tr></thead><tbody>${m(list, s => {
      const apps = db.apps.filter(a => a.s == s.id);
      return `<tr><td data-l="Student"><div class="xa-who">${avatar(s)}<div><a href="#/student/${s.id}"><b>${esc(s.n)}</b></a><span>${esc(s.e)}</span></div></div></td><td data-l="Department">${esc(s.d)}</td><td data-l="Score">${s.pct}%</td><td data-l="Applications">${apps.length}${apps.some(a => ['Interview', 'Shortlisted'].includes(a.st)) ? ' <span class="b interview">In progress</span>' : ''}</td><td data-l="Skills">${s.sk.length}</td><td><a class="btn sm" href="#/student/${s.id}">View</a></td></tr>`;
    })}</tbody></table></div>`;
  }
  const list = offers().filter(o => (!dep || o.s.d === dep) && (!cp || o.company === cp) && (!q || `${o.s.n} ${o.company} ${o.role}`.toLowerCase().includes(q)));
  if (!list.length) return empty('No placements match', 'Offers appear here when an application is marked Selected.', I.award);
  return `<div class="xa-tw"><table class="xa-t"><thead><tr><th>Student</th><th>Department</th><th>Company</th><th>Role</th><th>Package</th><th>Selected on</th><th>Offer letter</th><th></th></tr></thead><tbody>${m(list, o => `<tr><td data-l="Student"><div class="xa-who">${avatar(o.s)}<div><a href="#/student/${o.s.id}"><b>${esc(o.s.n)}</b></a><span>${esc(o.s.e)}</span></div></div></td><td data-l="Department">${esc(o.s.d)}</td><td data-l="Company"><b>${esc(o.company)}</b></td><td data-l="Role">${esc(o.role)}</td><td data-l="Package"><span class="xa-pk ${o.pkg >= 10 ? 'hi' : ''}">${esc(o.pk || '-')}</span></td><td data-l="Selected on">${fd(o.at)}</td><td data-l="Offer letter"><button class="btn sm ${o.of ? '' : 'fill'}" data-a="ofOpen" data-id="${o.aid}">${o.of ? (o.of.rs ? 'Student ' + o.of.rs.toLowerCase() : 'View / change') : 'Add letter'}</button></td><td><a class="btn sm" href="#/student/${o.s.id}">View</a></td></tr>`)}</tbody></table></div>`;
}

export function renderPlaced() {
  FV.tab = 'placed'; ui.LF = placedList;
  const all = offers(), ob = db.st.filter(s => s.ob), pl = new Set(all.map(o => o.s.id)), pk = [...new Map(all.map(o => [o.s.id, 0])).keys()].map(id => offer(id)).filter(Boolean);
  const rate = ob.length ? Math.round(pl.size / ob.length * 100) : 0, avg = pk.length ? (pk.reduce((a, b) => a + b, 0) / pk.length).toFixed(1) : '-';
  const depts = DEPTS.map(d => { const t = ob.filter(s => s.d === d), p = t.filter(s => pl.has(s.id)).length; return {d, t: t.length, p, r: t.length ? Math.round(p / t.length * 100) : 0}; });
  const cos = [...new Set(all.map(o => o.company))].sort();
  return `<div class="xa-page">${head('Placed Students', 'Offers, packages and who is still waiting', `<button class="btn" data-a="plCsv">${svg(I.dl)}Export CSV</button>`)}
  <div class="xa-stats five">${stat(I.award, pl.size, 'Students placed', 'g')}${stat(I.trend, rate + '%', 'Placement rate', 'p')}${stat(I.flag, all.length, 'Offers made', 'b')}${stat(I.award, pk.length ? Math.max(...pk) + ' LPA' : '-', 'Highest package', 'o')}${stat(I.trend, avg === '-' ? '-' : avg + ' LPA', 'Average package', 'p')}</div>
  <section class="xa-panel"><h3>Department-wise placement</h3><div class="xa-deps2">${m(depts, x => `<div><div><span>${esc(x.d)}</span><b>${x.r}%</b></div><u><s style="width:${x.r}%"></s></u><small>${x.p} of ${x.t} placed</small></div>`)}</div></section>
  <div class="xa-bar"><div class="xa-search">${svg(I.search)}<input class="fl" name="q" type="search" placeholder="Search student, company or role" aria-label="Search"></div>
    <div class="xa-seg" role="group" aria-label="View"><button class="fl on" data-n="tab" data-v="placed" type="button">Placed (${pl.size})</button><button class="fl" data-n="tab" data-v="pending" type="button">Yet to be placed (${ob.length - pl.size})</button></div>
    <select class="fl" name="d" aria-label="Department"><option value="">All departments</option>${m(DEPTS, d => `<option>${esc(d)}</option>`)}</select>
    <select class="fl" name="co" aria-label="Company"><option value="">All companies</option>${m(cos, c => `<option>${esc(c)}</option>`)}</select></div>
  <div id="lst">${placedList()}</div></div>`;
}

A.plCsv = () => {
  const pl = new Set(offers().map(o => o.s.id));
  if (FV.tab === 'pending') download('students-yet-to-be-placed.csv', [['Name', 'Email', 'Phone', 'Department', 'Percentage', 'Applications'], ...db.st.filter(s => s.ob && !pl.has(s.id)).map(s => [s.n, s.e, s.ph, s.d, s.pct, db.apps.filter(a => a.s == s.id).length])]);
  else download('placed-students.csv', [['Name', 'Email', 'Department', 'Company', 'Role', 'Package', 'Selected on'], ...offers().map(o => [o.s.n, o.s.e, o.s.d, o.company, o.role, o.pk, fd(o.at)])]);
};

/* ================================================================ ACTIVITY LOG */
const CATS: [string, string, (t: string) => boolean][] = [
  ['Drives', 'flag', t => /^Drive /.test(t) || /registered for/.test(t)],
  ['Interviews', 'users', t => /(scheduled|rescheduled|cancelled) for/.test(t)],
  ['Applications', 'cal', t => /^New application|withdrew|application/i.test(t)],
  ['Jobs', 'build', t => /^Job posted|^Notified/.test(t)],
  ['Students', 'users', t => /^New student/.test(t)],
  ['Resources', 'cal', t => /^Career resource/.test(t)],
  ['Messages', 'search', t => /^Contact message/.test(t)],
];
const catOf = (t: string) => (CATS.find(c => c[2](t)) || ['Other'])[0];
let logItems: {id: number; t: string; tm: number; rd: number}[] = [];

function logList() {
  const q = (FV.q || '').toLowerCase().trim(), c = FV.cat || '';
  const list = logItems.filter(x => (!c || catOf(x.t) === c) && (!q || x.t.toLowerCase().includes(q)));
  if (!list.length) return empty('No activity found', 'Try another category or search term.', I.trend);
  const groups = new Map<string, typeof list>();
  list.forEach(x => { const k = dayKey(x.tm); groups.set(k, [...(groups.get(k) || []), x]); });
  return [...groups].map(([k, items]) => `<section class="xa-day"><h3>${esc(dayLabel(k))}<small>${items.length}</small></h3><div class="xa-log">${m(items, x => `<div class="xa-ev"><i class="c-${catOf(x.t).toLowerCase()}">${svg(I[(CATS.find(z => z[0] === catOf(x.t)) || [0, 'trend'])[1] as 'trend'] || I.trend)}</i><div><p>${esc(x.t)}</p><small>${esc(catOf(x.t))} · ${new Date(x.tm).toLocaleTimeString('en-IN', {hour: 'numeric', minute: '2-digit'})}</small></div></div>`)}</div></section>`).join('');
}

export function renderActivity() {
  FV.cat = ''; ui.LF = logList; logItems = db.na.slice().sort((a, b) => b.tm - a.tm);
  queueMicrotask(async () => {
    try {
      const d = await api('GET', '/admin/activity') as {items: typeof logItems};
      logItems = d.items; const box = $('#lst'); if (box) box.innerHTML = logList();
      const n = $('#al-count'); if (n) n.textContent = String(logItems.length);
    } catch { /* keep the 100 items that came with the page */ }
  });
  return `<div class="xa-page">${head('Activity Log', 'A record of everything that happens on the portal', `<button class="btn" data-a="logCsv">${svg(I.dl)}Export CSV</button>`)}
  <div class="xa-bar"><div class="xa-search">${svg(I.search)}<input class="fl" name="q" type="search" placeholder="Search the log" aria-label="Search the log"></div><span class="mu"><b id="al-count">${logItems.length}</b> entries</span></div>
  <div class="xa-seg wrap" role="group" aria-label="Category"><button class="fl on" data-n="cat" data-v="" type="button">All</button>${m(['Applications', 'Interviews', 'Drives', 'Jobs', 'Students', 'Resources', 'Messages', 'Other'], c => `<button class="fl" data-n="cat" data-v="${c}" type="button">${c}</button>`)}</div>
  <div id="lst">${logList()}</div></div>`;
}
A.logCsv = () => download('activity-log.csv', [['Date', 'Category', 'Activity'], ...logItems.map(x => [new Date(x.tm).toLocaleString('en-IN'), catOf(x.t), x.t])]);

void left;
