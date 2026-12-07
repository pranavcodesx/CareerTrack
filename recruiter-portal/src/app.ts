/* Recruiter portal. Uses the same core as the admin panel (shared helpers, router, modal, shell). */
import {$, esc, m, db, api, call, ok, co, job, stu, avatar, fd, left, fld, sel, head, modal, ask, toast, media, FV, ui, A, F, start, DEPTS, CATS, ago} from './core';
import {initShell} from './shell';
import './offers';
import type {AppConfig} from './types';

const svg = (p: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="8" r="3.5"/><path d="M21 21v-2a4 4 0 0 0-3-3.9M16 4.2a3.5 3.5 0 0 1 0 6.6"/>',
  job: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
  cal: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M8 2v4m8-4v4M3 10h18"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flag: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
};
const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const isUrl = (s: string) => /^https?:\/\//i.test((s || '').trim());
const stat = (icon: string, n: string | number, l: string, c: string) => `<div class="xa-stat ${c}"><span>${svg(icon)}</span><div><b>${n}</b><small>${l}</small></div></div>`;
const empty = (t: string, s: string, icon = I.users) => `<div class="xa-empty">${svg(icon)}<b>${t}</b><p>${s}</p></div>`;
const tone = (n: number) => n >= 75 ? 'hi' : n >= 55 ? 'mid' : 'lo';
const me = () => (db as any).admin as {n: string; e: string; org: string; ds: string};
const jobOf = (id: number) => db.jobs.find(j => j.id == id) as any;
const hhmm = (t: number) => new Date(t).toLocaleTimeString('en-IN', {hour: 'numeric', minute: '2-digit'});
const dayLabel = (key: string) => {
  const t = new Date(key + 'T00:00:00'), diff = Math.round((+t - +new Date(dayKey(Date.now()) + 'T00:00:00')) / 864e5);
  const base = t.toLocaleDateString('en-IN', {weekday: 'long', day: 'numeric', month: 'short'});
  return diff === 0 ? `Today, ${base}` : diff === 1 ? `Tomorrow, ${base}` : base;
};
const STAGES = ['Applied', 'In Review', 'Shortlisted', 'Interview', 'Selected'];

/* ================================================================ DASHBOARD */
function renderDashboard() {
  const apps = db.apps as any[], jobs = db.jobs as any[], now = Date.now();
  const pending = jobs.filter(j => !j.ap), live = jobs.filter(j => j.ap && left(j.dl) >= 0);
  const upcoming = db.iv.filter(i => i.at >= now).sort((a, b) => a.at - b.at);
  const count = (s: string) => apps.filter(a => a.st === s).length;
  const top = apps.filter(a => !['Rejected', 'Closed', 'Selected'].includes(a.st) && a.ai && a.ai.score).sort((a, b) => b.ai.score - a.ai.score).slice(0, 5);
  const max = Math.max(1, ...STAGES.map(count));
  return `<div class="xa-page">${head(`Welcome, ${esc(me().n.split(' ')[0])}`, `Hiring at ${esc(me().org)}. Here is where your applicants stand.`,
    `<button class="btn fill" data-a="jobNew">${svg(I.plus)}Post a job</button>`)}
  <div class="xa-stats five">${stat(I.job, live.length, 'Live jobs', 'p')}${stat(I.users, apps.length, 'Applicants', 'b')}${stat(I.star, count('Shortlisted'), 'Shortlisted', 'o')}${stat(I.cal, upcoming.length, 'Upcoming interviews', 'g')}${stat(I.check, count('Selected'), 'Selected', 'g')}</div>
  ${pending.length ? `<div class="xr-note">${svg(I.clock)}<span><b>${pending.length} job${pending.length > 1 ? 's' : ''} waiting for approval.</b> The placement cell will publish ${pending.length > 1 ? 'them' : 'it'} to students after review.</span></div>` : ''}
  <div class="xr-two"><section class="xa-panel"><h3>Hiring pipeline</h3><div class="xr-pipe">${m(STAGES, s => `<div><span>${s}</span><u><s style="width:${Math.round(count(s) / max * 100)}%"></s></u><b>${count(s)}</b></div>`)}</div>
      <p class="mu xr-sub">Rejected: ${count('Rejected')}</p></section>
    <section class="xa-panel"><h3>Top candidates right now</h3>${top.length ? `<div class="xr-top">${m(top, a => { const s = stu(a.s); return `<button type="button" data-a="cand" data-id="${a.id}">${avatar(s)}<span><b>${esc(s.n)}</b><small>${esc(jobOf(a.j)?.t || '')}</small></span><i class="xr-score ${tone(a.ai.score)}">${a.ai.score}</i></button>`; })}</div>` : '<p class="mu">Candidates appear here after students apply.</p>'}</section></div>
  <section class="xa-panel"><h3>Upcoming interviews</h3>${upcoming.length ? m(upcoming.slice(0, 4), i => { const a = (db.apps as any[]).find(x => x.id == i.a), s = a && stu(a.s); return a && s ? `<div class="xr-iv"><time>${esc(new Date(i.at).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'}))}<b>${hhmm(i.at)}</b></time><span><b>${esc(s.n)}</b><small>${esc(jobOf(a.j)?.t || '')} · ${esc(i.r)} · ${esc(i.md)}</small></span></div>` : ''; }) + '<a class="btn sm" href="#/interviews">All interviews</a>' : '<p class="mu">No interviews scheduled. Shortlist candidates and schedule them from Applicants.</p>'}</section></div>`;
}

/* ================================================================ APPLICANTS */
function candidateRow(a: any) {
  const s = stu(a.s), j = jobOf(a.j), ai = a.ai || {};
  const closed = ['Rejected', 'Closed'].includes(a.st);
  const mini = (label: string, st: string, cls = '') => `<button class="btn sm ${cls}" data-a="setSt" data-id="${a.id}" data-st="${st}">${label}</button>`;
  return `<article class="xr-cand ${closed ? 'past' : ''}"><div class="xr-cand-main">${avatar(s)}<div class="xr-cand-id"><button type="button" class="xr-link" data-a="cand" data-id="${a.id}"><b>${esc(s.n)}</b></button><span>${esc(s.d)} · ${s.pct}% · ${esc(s.col || '')}</span><small>Applied for ${esc(j?.t || '')} · ${ago(+new Date(a.dt))}</small></div></div>
    <div class="xr-fit" title="AI fit score for this job"><i class="xr-score big ${tone(ai.score || 0)}">${ai.score ?? '-'}</i><span><b>AI fit</b><small>${ai.skills ?? 0}% skills match</small></span></div>
    <div class="xr-why">${m((ai.why || []).slice(0, 3), w => `<span>${esc(w)}</span>`)}${(ai.missing || []).length ? `<span class="miss">Missing: ${esc(ai.missing.slice(0, 3).join(', '))}</span>` : ''}</div>
    <div class="xr-st"><span class="b ${a.st.toLowerCase().replace(' ', '')}">${esc(a.st)}</span></div>
    <div class="xa-acts xr-acts">${closed ? '' : `${a.st === 'Applied' || a.st === 'In Review' ? mini('Shortlist', 'Shortlisted', 'fill') : ''}${['Shortlisted', 'Interview'].includes(a.st) ? `<button class="btn sm fill" data-a="ivSet" data-id="${a.id}">Schedule interview</button>` : ''}${a.st === 'Interview' ? mini('Select', 'Selected') : ''}${a.st === 'Selected' ? '' : mini('Reject', 'Rejected', 'dn')}`}${a.st === 'Selected' ? `<button class="btn sm ${a.of ? '' : 'fill'}" data-a="ofOpen" data-id="${a.id}">${a.of ? 'Offer letter' : 'Add offer letter'}</button>` : ''}<button class="btn sm" data-a="cand" data-id="${a.id}">Profile</button></div></article>`;
}

function applicantList() {
  const q = (FV.q || '').toLowerCase().trim(), jid = FV.job || '', st = FV.st || '';
  let list = (db.apps as any[]).filter(a => (!jid || a.j == jid) && (!st || a.st === st) && (!q || `${stu(a.s)?.n} ${stu(a.s)?.d} ${(stu(a.s)?.sk || []).join(' ')}`.toLowerCase().includes(q)));
  list = list.sort((a, b) => (b.ai?.score || 0) - (a.ai?.score || 0));
  return list.length ? m(list, candidateRow) : empty('No applicants match', 'Try another job or status, or wait for students to apply.');
}

function renderApplicants() {
  const p = new URLSearchParams(location.hash.split('?')[1] || '');
  FV.job = p.get('job') || ''; ui.LF = applicantList;
  const jobs = db.jobs as any[];
  return `<div class="xa-page">${head('Applicants', 'Ranked by an AI fit score that compares each profile with the job')}
  <div class="xr-note soft">${svg(I.star)}<span>The fit score blends skills match (50%), profile similarity (20%), marks (15%), projects and certificates (10%) and school marks (5%). Use it to decide whom to review first, not to decide for you.</span></div>
  <div class="xa-bar xr-applicant-filters"><div class="xa-search">${svg(I.search)}<input class="fl" name="q" type="search" placeholder="Search name, department or skill" aria-label="Search applicants"></div>
    <select class="fl" name="job" aria-label="Job"><option value="">All jobs</option>${m(jobs, j => `<option value="${j.id}" ${FV.job == j.id ? 'selected' : ''}>${esc(j.t)}</option>`)}</select>
    <select class="fl" name="st" aria-label="Status"><option value="">All statuses</option>${m([...STAGES, 'Rejected'], s => `<option>${s}</option>`)}</select></div>
  <div id="lst" class="xr-list">${applicantList()}</div></div>`;
}

A.setSt = (d: any) => {
  const a = (db.apps as any[]).find(x => x.id == d.id); if (!a) return;
  const s = stu(a.s);
  const run = () => call('PUT', `/recruiter/applications/${d.id}/status`, {status: d.st}, `${s.n} marked ${d.st}`);
  if (d.st === 'Rejected' || d.st === 'Selected') ask(`Mark ${s.n} as ${d.st}? The student is notified.`, run); else run();
};

A.cand = (d: any) => {
  const a = (db.apps as any[]).find(x => x.id == d.id); if (!a) return;
  const s = stu(a.s) as any, j = jobOf(a.j), ai = a.ai || {};
  const have = new Set((s.sk || []).map((x: string) => x.toLowerCase()));
  const need: string[] = j?.sk || [];
  modal(`${esc(s.n)}`, `<div class="xr-prof"><div id="brief"><div class="xa-skel"></div></div>
    <div class="xr-prof-h">${avatar(s)}<div><b>${esc(s.d)}</b><span>${esc(s.col || '')}</span><small>${esc(s.e)} · ${esc(s.ph || '')}</small></div><i class="xr-score big ${tone(ai.score || 0)}">${ai.score ?? '-'}</i></div>
    <div class="xr-grid"><div><small>Graduation</small><b>${s.pct}%</b></div><div><small>12th / Diploma</small><b>${s.p12}%</b></div><div><small>10th</small><b>${s.p10}%</b></div><div><small>Backlogs</small><b>${s.bk}</b></div></div>
    <h4>Skills for ${esc(j?.t || 'this job')}</h4><div class="xr-chips">${need.length ? m(need, k => `<span class="${have.has(k.toLowerCase()) ? 'ok' : 'no'}">${esc(k)}</span>`) : '<span>No skills listed</span>'}</div>
    ${s.sk?.length ? `<h4>All skills</h4><div class="xr-chips">${m(s.sk, (k: string) => `<span>${esc(k)}</span>`)}</div>` : ''}
    ${(ai.why || []).length ? `<h4>Why this score</h4><ul class="xr-ul">${m(ai.why, (w: string) => `<li>${esc(w)}</li>`)}</ul>` : ''}
    ${s.pr?.length ? `<h4>Projects</h4>${m(s.pr, (p: any) => `<div class="xr-item"><b>${esc(p.n)}</b><small>${esc(p.tk || '')}</small><p>${esc(p.ds || '')}</p>${p.lk ? `<a href="${esc(p.lk)}" target="_blank" rel="noopener">${esc(p.lk)}</a>` : ''}</div>`)}` : ''}
    ${s.ce?.length ? `<h4>Certifications</h4>${m(s.ce, (c: any) => `<div class="xr-item"><b>${esc(c.n)}</b><small>${esc(c.o || '')} ${esc(c.y || '')}</small></div>`)}` : ''}
    ${s.rsu ? `<p><a class="btn fill" href="${esc(media(s.rsu))}" target="_blank" rel="noopener">Open resume (${esc(s.rs || 'PDF')})</a></p>` : '<p class="mu">No resume uploaded.</p>'}</div>`, async () => undefined, 'Close');
  loadBrief(a.id);
};

const ivForm = (r?: any) => {
  const d = r ? new Date(r.at) : new Date(Date.now() + 864e5);
  return `<div class="fg2">${fld('Round name', 'r', r?.r || 'Interview', 'text', 'maxlength="60" required')}${fld('Date', 'date', dayKey(+d), 'date', 'required')}${fld('Time', 'time', r ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '10:00', 'time', 'required')}${sel('Mode', 'md', ['On-campus', 'Online', 'Phone'], r?.md || 'On-campus')}${fld('Location / meeting link', 'lc', r?.lc || '', 'text', 'maxlength="120" placeholder="Room or meeting link"')}</div>`;
};
const ivBody = (v: any) => ({at: new Date(`${v.date}T${v.time}`).toISOString(), r: v.r, md: v.md, lc: v.lc});

A.ivSet = (d: any) => {
  const a = (db.apps as any[]).find(x => x.id == d.id); if (!a) return;
  modal('Schedule interview', `<p class="mu">${esc(stu(a.s).n)} for ${esc(jobOf(a.j)?.t || '')}. The student is notified.</p>${ivForm()}`,
    async v => ok(await call('POST', `/recruiter/applications/${d.id}/interviews`, ivBody(v), 'Interview scheduled')), 'Schedule');
};

/* ================================================================ JOBS */
const stateOf = (j: any) => !j.ap ? 'pending' : left(j.dl) < 0 ? 'closed' : 'live';

function renderJobs() {
  const jobs = db.jobs as any[];
  return `<div class="xa-page">${head('My Jobs', 'Jobs go live for students after the placement cell approves them', `<button class="btn fill" data-a="jobNew">${svg(I.plus)}Post a job</button>`)}
  ${jobs.length ? `<div class="xr-jobs">${m(jobs, j => { const st = stateOf(j); return `<article class="xr-job"><div><h4>${esc(j.t)}</h4><p>${esc(j.l)} · ${esc(j.ty)} · ${esc(j.pk)}</p><div class="xa-depts">${m(j.sk.slice(0, 6), (k: string) => `<i>${esc(k)}</i>`)}</div></div>
      <div class="xr-job-m"><span class="b ${st === 'live' ? 'selected' : st === 'pending' ? 'applied' : 'closed'}">${st === 'live' ? 'Live' : st === 'pending' ? 'Waiting for approval' : 'Closed'}</span><small>${j.na} applicant${j.na == 1 ? '' : 's'} · ${st === 'closed' ? 'Closed ' : 'Last date '}${fd(j.dl)}</small>
      <div class="xa-acts"><a class="btn sm" href="#/applicants?job=${j.id}">Applicants</a><button class="ib" data-a="jobEdit" data-id="${j.id}" aria-label="Edit job">${svg(I.edit)}</button>${j.na ? '' : `<button class="ib dn" data-a="jobDel" data-id="${j.id}" aria-label="Delete job">${svg(I.trash)}</button>`}</div></div></article>`; })}</div>`
    : empty('No jobs yet', 'Post your first job. It goes live after approval by the placement cell.', I.job)}</div>`;
}

const jobForm = (j?: any) => `<div class="fg2">${fld('Job title', 't', j?.t || '', 'text', 'maxlength="120" required placeholder="Graduate Engineer Trainee"')}${fld('Location', 'l', j?.l || '', 'text', 'maxlength="80" required placeholder="Pune"')}
  ${sel('Job type', 'ty', ['Full Time', 'Internship', 'Part Time'], j?.ty || 'Full Time')}${fld('Package', 'pk', j?.pk || '', 'text', 'maxlength="40" placeholder="5 - 7 LPA"')}
  ${sel('Area', 'cat', CATS, j?.cat || CATS[0])}${fld('Last date to apply', 'dl', j?.dl || dayKey(Date.now() + 21 * 864e5), 'date', 'required')}
  ${fld('Minimum percentage', 'min', j?.min ?? 60, 'number', 'min="0" max="100"')}${fld('Maximum backlogs', 'mb', j?.mb ?? 0, 'number', 'min="0" max="20"')}
  ${fld('Required skills (comma separated)', 'sk', (j?.sk || []).join(', '), 'text', 'required placeholder="Python, SQL, Git"')}${fld('Experience', 'ex', j?.ex || 'Freshers', 'text', 'maxlength="40"')}</div>
  <fieldset class="xa-deps"><legend>Open to departments</legend>${m(DEPTS, (x: string) => `<label class="xa-ck"><input type="checkbox" name="dep" value="${esc(x)}" ${!j || j.d.includes(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`)}</fieldset>
  <div class="xr-jd"><span class="xr-jd-icon">${svg(I.star)}</span><span class="xr-jd-copy"><b>AI description writer</b><small>Fill in the title and skills to generate an editable draft.</small></span><button type="button" class="btn sm fill" data-a="jdGen">${svg(I.star)}Write with AI</button></div>
  <label>Description<textarea name="ds" rows="8" maxlength="1500" placeholder="Responsibilities, selection process, what you expect from candidates">${esc(j?.ds || '')}</textarea></label><div id="jd-tips"></div>`;

const jobBody = (v: any, f: HTMLFormElement) => ({t: v.t, l: v.l, ty: v.ty, pk: v.pk, cat: v.cat, dl: v.dl, min: v.min, mb: v.mb, ex: v.ex, ds: v.ds,
  sk: String(v.sk || '').split(',').map(x => x.trim()).filter(Boolean), d: [...f.querySelectorAll<HTMLInputElement>('input[name=dep]:checked')].map(x => x.value)});

A.jobNew = () => modal('Post a job', `<p class="mu">New jobs are reviewed by the placement cell before students can see them.</p>${jobForm()}`,
  async (v, f) => { const r = await call('POST', '/recruiter/jobs', jobBody(v, f)); if (r) toast('Job submitted for approval'); return ok(r); }, 'Submit for approval');
A.jobEdit = (d: any) => { const j = jobOf(d.id); if (j) modal('Edit job', jobForm(j), async (v, f) => ok(await call('PUT', `/recruiter/jobs/${d.id}`, jobBody(v, f), 'Job updated')), 'Save changes'); };
A.jobDel = (d: any) => ask('Delete this job?', () => call('DELETE', `/recruiter/jobs/${d.id}`, undefined, 'Job deleted'));

/* ================================================================ INTERVIEWS */
function renderInterviews() {
  const rows = db.iv.map(i => { const a = (db.apps as any[]).find(x => x.id == i.a); return a && stu(a.s) ? {i, a, s: stu(a.s), j: jobOf(a.j)} : null; }).filter(Boolean) as any[];
  const now = Date.now(), up = rows.filter(r => r.i.at >= now - 36e5).sort((x, y) => x.i.at - y.i.at), past = rows.filter(r => r.i.at < now - 36e5).sort((x, y) => y.i.at - x.i.at).slice(0, 8);
  const groups = new Map<string, any[]>();
  up.forEach(r => groups.set(dayKey(r.i.at), [...(groups.get(dayKey(r.i.at)) || []), r]));
  const row = (r: any, past = false) => `<article class="xa-row ${past ? 'past' : ''}"><time><b>${hhmm(r.i.at)}</b><small>${esc(r.i.md)}</small></time>
    <div class="xa-who">${avatar(r.s)}<div><b>${esc(r.s.n)}</b><span>${esc(r.s.d)}</span></div></div><div class="xa-what"><b>${esc(r.j?.t || '')}</b><span><em class="xa-rd">${esc(r.i.r)}</em></span></div>
    <div class="xa-where">${r.i.lc ? `<span>${svg(/online|phone/i.test(r.i.md) ? I.video : I.pin)}${isUrl(r.i.lc) ? `<a href="${esc(r.i.lc)}" target="_blank" rel="noopener">Meeting link</a>` : esc(r.i.lc)}</span>` : ''}</div>
    <div class="xa-acts">${past ? '' : `<button class="btn sm" data-a="ivEdit" data-id="${r.i.id}">Reschedule</button><button class="ib dn" data-a="ivDel" data-id="${r.i.id}" aria-label="Cancel interview">${svg(I.trash)}</button>`}</div></article>`;
  return `<div class="xa-page">${head('Interviews', 'Your scheduled interviews with campus candidates')}
  ${up.length ? [...groups].map(([k, items]) => `<section class="xa-day"><h3>${esc(dayLabel(k))}<small>${items.length}</small></h3>${m(items, r => row(r))}</section>`).join('') : empty('No upcoming interviews', 'Shortlist candidates in Applicants, then schedule an interview.', I.cal)}
  ${past.length ? `<section class="xa-day"><h3>Recently completed</h3>${m(past, r => row(r, true))}</section>` : ''}</div>`;
}
A.ivEdit = (d: any) => {
  const i = db.iv.find(x => x.id == d.id); if (!i) return;
  modal('Reschedule interview', ivForm(i), async v => ok(await call('PUT', `/recruiter/interviews/${d.id}`, ivBody(v), 'Interview updated')), 'Save changes');
};
A.ivDel = (d: any) => ask('Cancel this interview? The student is notified.', () => call('DELETE', `/recruiter/interviews/${d.id}`, undefined, 'Interview cancelled'));

/* ================================================================ DRIVES + COMPANY */
function renderDrives() {
  const list = db.dr.slice().sort((a, b) => a.dt.localeCompare(b.dt));
  return `<div class="xa-page">${head('Campus Drives', 'Drives the placement cell has scheduled for your company')}
  ${list.length ? `<div class="xa-drives">${m(list, d => { const t = new Date(d.dt + 'T00:00:00'), past = d.dt < dayKey(Date.now());
    return `<article class="xa-drive ${past ? 'past' : ''}"><div class="xa-date"><b>${t.getDate()}</b><span>${t.toLocaleString('en', {month: 'short'})}</span></div><div class="xa-drive-b"><div class="xa-drive-h"><h4>${esc(d.t)}</h4><span class="b ${d.st === 'Cancelled' ? 'rejected' : past ? 'closed' : 'selected'}">${d.st === 'Cancelled' ? 'Cancelled' : past ? 'Completed' : 'Scheduled'}</span></div>
      <div class="xa-meta"><span>${svg(I.clock)}${esc(d.tm || 'Time not set')}</span><span>${svg(I.pin)}${esc(d.vn || 'Venue not set')}</span><span class="xa-chip">${esc(d.md)}</span></div>
      <div class="xa-reg"><div><b>${d.rg || 0}</b> students registered</div></div></div></article>`; })}</div>`
    : empty('No drives scheduled', 'Ask the placement cell to schedule a campus drive for your company.', I.flag)}</div>`;
}

function renderCompany() {
  const c = db.cos[0] as any;
  return `<div class="xa-page">${head('Company Profile', 'This is what students see in the company directory')}
  <section class="xa-panel"><form data-f="company" class="xr-form"><div class="fg2">${fld('Tagline', 'tg', c.tg || '', 'text', 'maxlength="120"')}${fld('Website', 'w', c.w || '', 'url', 'placeholder="https://"')}${fld('Employees', 'em', c.em || '', 'text', 'maxlength="30" placeholder="5000+"')}${fld('Countries', 'ct', c.ct || '', 'text', 'maxlength="30"')}${fld('Contact phone', 'p', c.p || '', 'text', 'maxlength="30"')}</div>
    <label>About the company<textarea name="ab" rows="6" maxlength="2000">${esc(c.ab || '')}</textarea></label><button class="btn fill" type="submit">Save profile</button></form></section></div>`;
}
F.company = async (v: any) => { await call('PUT', '/recruiter/company', {tg: v.tg, w: v.w, em: v.em, ct: v.ct, p: v.p, ab: v.ab}, 'Company profile saved'); };

function renderNotifications() {
  const notes = db.na.slice().sort((a, b) => b.tm - a.tm);
  return `<div class="xa-page">${head('Notifications', 'Updates about applicants, jobs and interviews for your company',
    '<button class="btn nt-read-all" data-a="readAll">Mark all as read</button>')}
    ${notes.length ? notes.map(x => `<button type="button" class="pn row nt ${x.rd ? '' : 'un'}" data-a="readNote" data-id="${x.id}">
      <span class="ic" aria-hidden="true">🔔</span><span class="grow">${esc(x.t)}</span>
      <small class="mu nt-state ${x.rd ? '' : 'new'}">${x.rd ? 'Seen' : 'New'} · ${ago(x.tm)}</small></button>`).join('')
      : empty('No notifications yet', 'Company updates about new applications, job approvals and interviews will appear here.')}</div>`;
}

A.readNote = (d: any) => {
  const note = db.na.find(x => x.id === Number(d.id));
  if (note && !note.rd) return call('POST', '/recruiter/notifications/read', {id: note.id});
};
A.readAll = () => call('POST', '/recruiter/notifications/read', {}, 'All marked as read');

const V: Record<string, (a?: string) => string> = {dashboard: renderDashboard, applicants: renderApplicants, jobs: renderJobs, interviews: renderInterviews, drives: renderDrives, company: renderCompany, notifications: renderNotifications};
const CFG: AppConfig = {role: 'Recruiter Portal',
  nav: [['dashboard', '▦', 'Dashboard', 'Overview'], ['applicants', '👥', 'Applicants', 'Hiring'], ['jobs', '💼', 'My Jobs', 'Hiring'], ['interviews', '📅', 'Interviews', 'Hiring'],
    ['drives', '🚩', 'Campus Drives', 'Campus'], ['company', '🏢', 'Company Profile', 'Account'], ['notifications', '🔔', 'Notifications', 'Account']],
  al: {}, views: V as any, to: 'logout.html', sp: 'Search applicants', sv: 'applicants', pf: 'company', user: () => (db as any).admin, unread: () => db.na.filter(x => !x.rd).length};
start(CFG).then(() => initShell(CFG));
void job; void co; void ago;

A.jdGen = async () => {
  const f = document.querySelector('.md form') as HTMLFormElement | null; if (!f) return;
  const val = (n: string) => (f.querySelector(`[name=${n}]`) as HTMLInputElement | null)?.value || '';
  const deps = [...f.querySelectorAll<HTMLInputElement>('input[name=dep]:checked')].map(x => x.value);
  try {
    const r = await api('POST', '/recruiter/ai/job-description', {t: val('t'), sk: val('sk'), ty: val('ty'), l: val('l'), min: val('min'), mb: val('mb'), d: deps});
    (f.querySelector('[name=ds]') as HTMLTextAreaElement).value = String(r.description).replace(/\*\*/g, '').slice(0, 1500);
    const sk = f.querySelector('[name=sk]') as HTMLInputElement; if (!sk.value.trim() && r.skills.length) sk.value = r.skills.join(', ');
    const tips = [...(r.suggested_skills?.length ? [`Suggested skills: ${r.suggested_skills.join(', ')}`] : []), ...r.tips];
    $('#jd-tips').innerHTML = tips.length ? `<div class="xr-note soft">${svg(I.star)}<span>${tips.map(esc).join('<br>')}</span></div>` : '';
    toast('Description written. Please review and edit it.');
  } catch (e: any) { toast(e?.error || 'Could not write the description'); }
};

async function loadBrief(id: number) {
  const box = $('#brief'); if (!box) return;
  try {
    const b = await api('GET', `/recruiter/applications/${id}/brief`) as {summary: string; strengths: string[]; gaps: string[]; flags: string[]; questions: {q: string; why: string}[]};
    if (!$('#brief')) return;
    box.innerHTML = `<div class="xr-brief"><h4>${svg(I.star)} AI brief</h4><p>${esc(b.summary)}</p>
      <div class="xr-bcols"><div><b>Strengths</b>${b.strengths.length ? `<ul>${m(b.strengths, x => `<li>${esc(x)}</li>`)}</ul>` : '<p class="mu">None found</p>'}</div><div><b>Gaps and flags</b>${b.gaps.length + b.flags.length ? `<ul>${m([...b.gaps, ...b.flags], x => `<li>${esc(x)}</li>`)}</ul>` : '<p class="mu">None found</p>'}</div></div>
      <b>Suggested interview questions</b><ol class="xr-qs">${m(b.questions, q => `<li>${esc(q.q)}<small>${esc(q.why)}</small></li>`)}</ol></div>`;
  } catch { if ($('#brief')) $('#brief').innerHTML = ''; }
}
