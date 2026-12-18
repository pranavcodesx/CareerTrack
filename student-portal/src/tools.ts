/* New student pages: Resume Builder, Skill Gap & Readiness, Placement Statistics, Help & FAQ. */
import {$, $$, S, esc, m, db, api, co, left, elig, toast, media, A, F, ui, FV, head} from './core';
import type {Student} from './types';
import {logo} from './extras';
import {loadPrediction, loadMarket} from './ai';

const me = (): Student => db.st[0];
const svg = (p: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const open = () => db.jobs.filter(j => left(j.dl) >= 0);

/* ================================================================ RESUME BUILDER */
type Tpl = 'modern' | 'classic' | 'compact';
interface RB { tpl: Tpl; accent: string; summary: string; show: Record<string, boolean>; }
const ACCENTS = ['#6d4aff', '#0e9f6e', '#2563eb', '#e5484d', '#f59e0b', '#111827'];
const rbState = (): RB => ({
  tpl: 'modern', accent: ACCENTS[0], summary: '',
  show: {summary: true, education: true, skills: true, projects: true, certs: true, photo: false},
  ...S.get('resume-builder', {}),
});
let rb: RB = rbState();
const saveRb = () => S.set('resume-builder', rb);
const GROUPS: [string, string][] = [['tech', 'Technical'], ['lang', 'Languages'], ['fw', 'Frameworks & Tools'], ['soft', 'Soft skills']];

function autoSummary(s: Student) {
  const top = s.skills.filter(k => k.c !== 'soft').slice(0, 4).map(k => k.n);
  const role = s.pref.roles[0] || 'software';
  return `${s.deg || 'B.E.'} ${s.d} student at ${s.col || 'my college'}${s.py ? `, graduating in ${s.py}` : ''}, with hands-on skills in ${top.length ? top.join(', ') : 'programming and problem solving'}. Looking for an entry-level ${role} role where I can build real products and keep learning.`;
}

function sheetHtml() {
  const s = me(), sum = (rb.summary || '').trim() || autoSummary(s);
  const contact = [s.e, s.ph, s.loc].filter(Boolean).map(esc);
  const skills = GROUPS.map(([k, label]) => ({label, list: s.skills.filter(x => x.c === k)})).filter(g => g.list.length);
  const proj = s.pr.filter(p => p.st !== 'Draft');
  const score = s.sty === 'CGPA' ? `CGPA ${s.sc}` : `${s.sc}%`;
  const edu = `<div class="rb-item"><div class="rb-row"><b>${esc(s.deg || 'B.E.')} in ${esc(s.d)}</b><span>${s.py ? 'Graduating ' + s.py : esc(s.yr)}</span></div><div class="rb-sub">${esc(s.col)}</div>
    <div class="rb-sub">${esc(score)}${s.pct ? ` (${s.pct}% equivalent)` : ''}${s.p12 ? ` · 12th / Diploma: ${s.p12}%` : ''}${s.p10 ? ` · 10th: ${s.p10}%` : ''}${s.bk ? ` · Backlogs: ${s.bk}` : ' · No backlogs'}</div></div>`;
  const section = (t: string, body: string) => `<section class="rb-sec"><h2>${t}</h2>${body}</section>`;
  const head = `<header class="rb-head">${rb.show.photo && s.photo ? `<img class="rb-ph" src="${esc(media(s.photo))}" alt="">` : ''}<div><h1>${esc(s.n)}</h1>${s.pref.roles[0] ? `<p class="rb-role">${esc(s.pref.roles[0])}</p>` : ''}<p class="rb-contact">${contact.join('<i>•</i>')}</p></div></header>`;
  const sumSec = rb.show.summary ? section('Profile', `<p>${esc(sum)}</p>`) : '';
  const eduSec = rb.show.education ? section('Education', edu) : '';
  const projSec = rb.show.projects && proj.length ? section('Projects', m(proj, p => `<div class="rb-item"><div class="rb-row"><b>${esc(p.n)}</b>${p.tk ? `<span>${esc(p.tk)}</span>` : ''}</div>${p.ds ? `<div class="rb-sub">${esc(p.ds)}</div>` : ''}${p.lk ? `<div class="rb-link">${esc(p.lk)}</div>` : ''}</div>`)) : '';
  const certSec = rb.show.certs && s.ce.length ? section('Certifications', m(s.ce, c => `<div class="rb-item"><div class="rb-row"><b>${esc(c.n)}</b><span>${esc(c.y || '')}</span></div>${c.o ? `<div class="rb-sub">${esc(c.o)}</div>` : ''}</div>`)) : '';
  const skillSec = rb.show.skills && skills.length ? section('Skills', m(skills, g => `<div class="rb-sk"><b>${g.label}</b><span>${g.list.map(x => esc(x.n)).join(', ')}</span></div>`)) : '';
  const wrap = (inner: string) => `<div class="rb-sheet t-${rb.tpl}" style="--ac:${rb.accent}">${inner}</div>`;
  return rb.tpl === 'compact'
    ? wrap(`${head}<div class="rb-cols"><aside>${skillSec}${certSec}</aside><div>${sumSec}${eduSec}${projSec}</div></div>`)
    : wrap(`${head}${sumSec}${eduSec}${projSec}${certSec}${skillSec}`);
}

function resumeChecks() {
  const s = me(), ok = (c: boolean, t: string) => ({c, t});
  const list = [
    ok(!!(s.e && s.ph && s.loc), 'Email, phone and city are on the resume'),
    ok(s.skills.length >= 6, 'At least 6 skills listed'),
    ok(s.skills.some(k => k.c === 'tech') && s.skills.some(k => k.c === 'fw'), 'Both core technical skills and tools/frameworks'),
    ok(s.pr.length >= 1, 'At least one project'),
    ok(s.pr.some(p => p.lk), 'A project has a GitHub or demo link'),
    ok(s.ce.length >= 1, 'At least one certification'),
    ok(!!(rb.summary || '').trim(), 'You wrote your own profile summary'),
  ];
  return {list, pct: Math.round(list.filter(x => x.c).length / list.length * 100)};
}

export function fitResume() {
  const stage = $('.rb-stage') as HTMLElement | null, sheet = $('.rb-sheet') as HTMLElement | null;
  if (!stage || !sheet) return;
  const k = Math.min(1, stage.clientWidth / 794);
  sheet.style.transform = `scale(${k})`;
  stage.style.height = sheet.offsetHeight * k + 'px';
}
addEventListener('resize', fitResume);

function drawResume() {
  const st = $('.rb-stage'); if (!st) return;
  st.innerHTML = sheetHtml();
  const c = resumeChecks();
  $('#rb-score').innerHTML = `<b>${c.pct}%</b><small>resume strength</small>`;
  $('#rb-checks').innerHTML = m(c.list, x => `<li class="${x.c ? 'ok' : ''}">${svg(x.c ? '<path d="m5 12 5 5 9-10"/>' : '<circle cx="12" cy="12" r="8"/>')}${esc(x.t)}</li>`);
  $$('[data-rb-tpl]').forEach(b => b.classList.toggle('on', b.dataset.rbTpl === rb.tpl));
  $$('[data-rb-ac]').forEach(b => b.classList.toggle('on', b.dataset.rbAc === rb.accent));
  fitResume();
}

export function renderBuilder() {
  rb = rbState();
  const s = me();
  const tog = (k: string, l: string) => `<label class="rb-tg"><input type="checkbox" data-rb-show="${k}" ${rb.show[k] ? 'checked' : ''}><span></span>${l}</label>`;
  queueMicrotask(drawResume);
  return `<div class="xp-page rb-page">${head('Resume Builder', 'Build a clean, ATS-friendly resume from your profile and download it as a PDF',
    `<div class="rb-actions"><button class="btn" data-a="rbCopy">Copy as text</button><button class="btn fill" data-a="rbPrint">${svg('<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>')}Download PDF</button></div>`)}
  <div class="rb-layout">
    <aside class="rb-side">
      <section class="pn"><h3>Template</h3><div class="rb-tpls">${(['modern', 'classic', 'compact'] as Tpl[]).map(t => `<button type="button" data-a="rbTpl" data-rb-tpl="${t}" data-v="${t}"><i class="t-${t}"></i><span>${t[0].toUpperCase() + t.slice(1)}</span></button>`).join('')}</div>
        <h3>Accent colour</h3><div class="rb-acs">${ACCENTS.map(a => `<button type="button" data-a="rbAc" data-rb-ac="${a}" data-v="${a}" style="--c:${a}" aria-label="Accent ${a}"></button>`).join('')}</div></section>
      <section class="pn"><h3>Sections</h3><div class="rb-togs">${tog('summary', 'Profile summary')}${tog('education', 'Education')}${tog('skills', 'Skills')}${tog('projects', 'Projects')}${tog('certs', 'Certifications')}${s.photo ? tog('photo', 'Profile photo') : ''}</div></section>
      <section class="pn"><h3>Profile summary</h3><textarea id="rb-sum" rows="5" maxlength="420" placeholder="Leave empty to use an auto-written summary">${esc(rb.summary)}</textarea><small class="mu">Short and specific works best. 2 to 3 lines.</small></section>
      <section class="pn rb-str"><div class="rb-sc" id="rb-score"></div><ul class="rb-ck" id="rb-checks"></ul><p class="mu rb-fixit">Fix the gaps in <a href="#/profile">My Profile</a>, <a href="#/projects">Projects</a> and <a href="#/certificates">Certificates</a>. The resume updates automatically.</p></section>
    </aside>
    <div class="rb-stagewrap"><div class="rb-stage" aria-label="Resume preview"></div><p class="mu rb-hint">In the print window choose <b>Save as PDF</b>, paper size <b>A4</b> and turn <b>Headers and footers</b> off.</p></div>
  </div></div>`;
}

A.rbTpl = (d: any) => { rb.tpl = d.v; saveRb(); drawResume(); };
A.rbAc = (d: any) => { rb.accent = d.v; saveRb(); drawResume(); };
A.rbPrint = () => { drawResume(); setTimeout(() => print(), 60); };
A.rbCopy = async () => {
  const el = $('.rb-sheet'); if (!el) return;
  const text = el.innerText.replace(/\n{3,}/g, '\n\n').trim();
  try { await navigator.clipboard.writeText(text); toast('Resume text copied'); } catch { toast('Could not copy. Select the text manually.'); }
};
document.addEventListener('change', e => {
  const t = e.target as HTMLInputElement, k = t.dataset?.rbShow;
  if (k) { rb.show[k] = t.checked; saveRb(); drawResume(); }
});
let sumTimer = 0;
document.addEventListener('input', e => {
  const t = e.target as HTMLTextAreaElement;
  if (t.id !== 'rb-sum') return;
  rb.summary = t.value; clearTimeout(sumTimer);
  sumTimer = window.setTimeout(() => { saveRb(); drawResume(); }, 250);
});

/* ================================================================ SKILL GAP & READINESS */
function readiness() {
  const s = me(), jobs = open(), eligible = jobs.filter(j => elig(s, j).ok).length;
  const apps = db.apps.length, projects = s.pr.length, certs = s.ce.length;
  const f = [
    {k: 'profile', l: 'Profile completeness', w: 25, v: s.pp, href: '#/profile', tip: 'Complete every section of My Profile'},
    {k: 'skills', l: 'Skills', w: 20, v: Math.min(100, s.skills.filter(x => x.c !== 'soft').length * 17), href: '#/skills', tip: 'Add more technical skills (6 or more)'},
    {k: 'reach', l: 'Job eligibility', w: 20, v: jobs.length ? Math.round(eligible / jobs.length * 100) : 0, href: '#/jobs', tip: 'Raise your skill match to qualify for more jobs'},
    {k: 'portfolio', l: 'Projects & certificates', w: 15, v: Math.min(100, projects * 40 + certs * 30), href: '#/projects', tip: 'Add projects and certifications'},
    {k: 'resume', l: 'Resume', w: 10, v: s.rs ? 100 : 0, href: '#/builder', tip: 'Upload or build your resume'},
    {k: 'activity', l: 'Application activity', w: 10, v: Math.min(100, apps * 34), href: '#/jobs', tip: 'Apply to jobs you are eligible for'},
  ];
  const score = Math.round(f.reduce((t, x) => t + x.v * x.w / 100, 0));
  return {f, score, eligible, total: jobs.length};
}

const band = (n: number) => n >= 80 ? ['Placement ready', 'g'] : n >= 60 ? ['Strong profile', 'b'] : n >= 40 ? ['Getting there', 'o'] : ['Just starting', 'r'];

function ring(score: number) {
  const r = 52, c = 2 * Math.PI * r;
  return `<svg class="rd-ring" viewBox="0 0 130 130" role="img" aria-label="Readiness score ${score} out of 100"><circle cx="65" cy="65" r="${r}" class="bg"/><circle cx="65" cy="65" r="${r}" class="fg" stroke-dasharray="${(c * score / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 65 65)"/><text x="65" y="63" text-anchor="middle" class="n">${score}</text><text x="65" y="82" text-anchor="middle" class="u">out of 100</text></svg>`;
}

function bestFit() {
  const s = me();
  return open().filter(j => !db.apps.some(a => a.j == j.id)).map(j => ({j, e: elig(s, j)}))
    .sort((a, b) => Number(b.e.ok) - Number(a.e.ok) || b.e.m - a.e.m).slice(0, 4);
}

function strengths() {
  const s = me(), have = new Set(s.sk.map(x => x.toLowerCase())), jobs = open(), counts = new Map<string, number>();
  jobs.forEach(j => j.sk.forEach(k => { if (have.has(k.toLowerCase())) counts.set(k, (counts.get(k) || 0) + 1); }));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
}

export function renderReadiness() {
  const r = readiness(), [label, tone] = band(r.score), s = me();
  const todo = r.f.filter(x => x.v < 100).sort((a, b) => b.w * (100 - b.v) - a.w * (100 - a.v)).slice(0, 4);
  const fit = bestFit(), str = strengths();
  queueMicrotask(loadGap);
  queueMicrotask(() => { loadPrediction(); loadMarket(); });
  return `<div class="xp-page rd-page">${head('Skill Gap & Readiness', 'See how ready you are for placements and what to improve next')}
  <section class="pn rd-hero"><div class="rd-ringbox">${ring(r.score)}<span class="rd-band ${tone}">${label}</span></div>
    <div class="rd-hero-b"><h2>Hi ${esc(s.n.split(' ')[0])}, you are ${r.score >= 80 ? 'ready to apply widely' : r.score >= 60 ? 'close to placement ready' : 'building your base'}.</h2>
    <p class="mu">You are eligible for <b>${r.eligible}</b> of <b>${r.total}</b> open jobs. Work on the items below to unlock more.</p>
    <div class="rd-bars">${m(r.f, x => `<div class="rd-bar"><div><span>${x.l}</span><b>${x.v}%</b></div><i><u style="width:${x.v}%"></u></i></div>`)}</div></div></section>
  <div class="rd-insights">
    <section class="pn" id="rd-pred"><div class="xp-skel tall"></div></section>
    <section class="pn" id="rd-market"><div class="xp-skel tall"></div></section>
  </div>
  <div class="rd-board">
    <div class="rd-board-col">
      <section class="pn"><h3>Your next best actions</h3>${todo.length ? `<ol class="rd-todo">${m(todo, x => `<li><div><b>${x.tip}</b><small>${x.l} · ${x.v}% done · worth ${x.w}% of your score</small></div><a class="btn sm" href="${x.href}">Go</a></li>`)}</ol>` : '<p class="mu">Everything is in great shape. Keep applying and check the calendar for drives.</p>'}</section>
      <section class="pn"><h3>Best-fit open jobs</h3>${fit.length ? `<div class="rd-fit">${m(fit, ({j, e}) => `<a href="#/job/${j.id}">${logo(co(j.c))}<div><b>${esc(j.t)}</b><small>${esc(co(j.c)?.n || '')} · ${esc(j.pk)}</small>${e.miss.length ? `<small class="rd-miss">Missing: ${e.miss.slice(0, 3).map(esc).join(', ')}</small>` : '<small class="rd-ok">You have every listed skill</small>'}</div><span class="rd-pct ${e.ok ? 'ok' : ''}">${e.m}%</span></a>`)}</div>` : '<p class="mu">No open jobs to compare right now.</p>'}</section>
    </div>
    <div class="rd-board-col">
      <section class="pn"><h3>Skills the market wants from you</h3><div id="rd-gap" class="rd-gap"><div class="xp-skel"></div><div class="xp-skel"></div><div class="xp-skel"></div></div></section>
      <section class="pn"><h3>Your in-demand skills</h3>${str.length ? `<div class="rd-str">${m(str, ([k, n]) => `<span><b>${esc(k)}</b>${n} job${n > 1 ? 's' : ''}</span>`)}</div>` : '<p class="mu">Add skills to your profile to see how many open jobs ask for them.</p>'}</section>
    </div>
  </div></div>`;
}

async function loadGap() {
  const box = $('#rd-gap'); if (!box) return;
  try {
    const d = await api('GET', '/student/skill-gap') as {skills: {skill: string; job_count: number; job_titles: string[]; more_jobs: number}[]};
    if (!$('#rd-gap')) return;
    box.innerHTML = d.skills.length ? d.skills.slice(0, 8).map(x => `<div class="rd-g"><div><b>${esc(x.skill)}</b><small>${esc(x.job_titles.slice(0, 2).join(', '))}${x.more_jobs ? ` +${x.more_jobs} more` : ''}</small></div><span>${x.job_count} job${x.job_count > 1 ? 's' : ''}</span></div>`).join('')
      : '<p class="mu">No gaps found. Your skills already cover the jobs open for your department.</p>';
  } catch (e: any) {
    if ($('#rd-gap')) box.innerHTML = `<p class="mu">${esc(e.error || 'Could not load skill gaps.')}</p>`;
  }
}

/* ================================================================ PLACEMENT STATISTICS */
interface Stats { total: number; placed: number; rate: number; offers: number; recruiters: number; hi: number; avg: number; median: number;
  depts: {d: string; n: number; p: number; r: number}[]; top: {n: string; o: number; lg: string}[]; dist: {l: string; n: number}[]; monthly: {m: string; n: number}[]; open_jobs: number; }

export function renderStats() {
  queueMicrotask(loadStats);
  return `<div class="xp-page st-page">${head('Placement Statistics', 'How your campus is performing this season. Figures are anonymous.')}<div id="st-body"><div class="xp-stats"><div class="xp-skel tall"></div><div class="xp-skel tall"></div><div class="xp-skel tall"></div><div class="xp-skel tall"></div></div></div></div>`;
}

async function loadStats() {
  const box = $('#st-body'); if (!box) return;
  let d: Stats;
  try { d = await api('GET', '/student/stats'); } catch (e: any) { if ($('#st-body')) box.innerHTML = `<div class="xp-empty"><b>${esc(e.error || 'Could not load statistics')}</b><p>Please try again in a moment.</p></div>`; return; }
  if (!$('#st-body')) return;
  const mine = d.depts.find(x => x.d === me().d), maxO = Math.max(1, ...d.top.map(x => x.o));
  const kpi = (n: string, l: string, c: string, sub = '') => `<div class="xp-stat ${c} st-k"><div><b>${n}</b><small>${l}</small>${sub ? `<em>${sub}</em>` : ''}</div></div>`;
  const maxM = Math.max(1, ...d.monthly.map(x => x.n)), COL = ['#6d4aff', '#18b26b', '#f59e0b', '#2563eb'];
  const bars = `<div class="st-bars" role="img" aria-label="Offers per month">${m(d.monthly, x => `<div><div class="bar"><u style="height:${Math.max(x.n ? 8 : 2, Math.round(x.n / maxM * 100))}%"><b>${x.n}</b></u></div><span>${x.m}</span></div>`)}</div>`;
  let acc = 0;
  const stops = d.dist.map((x, i) => { const from = acc; acc += d.placed ? x.n / d.placed * 100 : 0; return `${COL[i]} ${from.toFixed(1)}% ${acc.toFixed(1)}%`; }).join(',');
  const donut = `<div class="st-donut"><div class="ring" style="background:conic-gradient(${stops})" role="img" aria-label="Students by package band"><div><b>${d.placed}</b><small>placed</small></div></div><ul>${m(d.dist, (x, i) => `<li><i style="background:${COL[i]}"></i><span>${esc(x.l)}</span><b>${x.n}</b></li>`)}</ul></div>`;
  box.innerHTML = d.total ? `
  <div class="xp-stats six">${kpi(d.rate + '%', 'Placement rate', 'g', `${d.placed} of ${d.total} students`)}${kpi(d.hi ? d.hi + ' LPA' : '-', 'Highest package', 'p')}${kpi(d.avg ? d.avg + ' LPA' : '-', 'Average package', 'b')}${kpi(d.median ? d.median + ' LPA' : '-', 'Median package', 'o')}${kpi(String(d.offers), 'Offers made', 'p')}${kpi(String(d.recruiters), 'Recruiters hired', 'g', `${d.open_jobs} jobs still open`)}</div>
  <div class="xp-split two">
    <section class="pn"><h3>Offers by month</h3>${bars}</section>
    <section class="pn ${d.placed ? '' : 'st-dist-empty'}"><h3>Package distribution</h3>${d.placed ? donut : '<p class="mu">No placements recorded yet.</p>'}</section>
  </div>
  <div class="xp-split two">
    <section class="pn"><h3>Department-wise placement</h3>${mine ? `<p class="mu st-you">Your department (${esc(mine.d)}) is at <b>${mine.r}%</b>, campus average is <b>${d.rate}%</b>.</p>` : ''}<div class="st-dep">${m(d.depts, x => `<div class="${x.d === me().d ? 'me' : ''}"><div><span>${esc(x.d)}${x.d === me().d ? ' <em>You</em>' : ''}</span><b>${x.r}%</b></div><i><u style="width:${x.r}%"></u></i><small>${x.p} of ${x.n} placed</small></div>`)}</div></section>
    <section class="pn"><h3>Top recruiters</h3>${d.top.length ? `<div class="st-top">${m(d.top, x => `<div>${logo({lg: x.lg, n: x.n} as any)}<span>${esc(x.n)}</span><i><u style="width:${Math.round(x.o / maxO * 100)}%"></u></i><b>${x.o}</b></div>`)}</div>` : '<p class="mu">Recruiters will appear here once offers are made.</p>'}</section>
  </div>` : `<div class="xp-empty"><b>No placement data yet</b><p>Statistics appear after students complete their profiles.</p></div>`;
}

/* ================================================================ HELP & FAQ */
const faqs = () => {
  const pol = db.pol;
  return [
    ['Getting started', 'How do I complete my profile?', 'Open <a href="#/profile">My Profile</a> and fill each tab: Personal Info, Academic Details, Skills &amp; Interests and Resume &amp; Documents. A complete profile unlocks job eligibility and raises your <a href="#/readiness">readiness score</a>.'],
    ['Getting started', 'Which resume formats can I upload?', 'PDF, DOC or DOCX up to 5 MB. No resume yet? Create one in the <a href="#/builder">Resume Builder</a>, download it as a PDF and upload it in My Profile.'],
    ['Applications', 'Why can I not apply to a job?', 'The Apply button is blocked when: your department is not eligible, your percentage, 10th or 12th marks are below the minimum, your backlogs are above the limit, your skill match is under 60%, the deadline has passed, you have not uploaded a resume' + (pol.one ? ', or the placement policy applies to you' : '') + '. The job page lists the exact reason.'],
    ['Applications', 'What do the application stages mean?', 'Applied, then In Review, then Shortlisted, then Interview, then Selected. Rejected and Closed are final outcomes. Open <a href="#/applications">My Applications</a> and tap Track to see the full timeline.'],
    ['Applications', 'Can I withdraw an application?', 'Yes. Open My Applications and choose Withdraw. You can apply again before the deadline.'],
    ['Eligibility & policy', 'How is the skill match calculated?', 'It is the share of the job&rsquo;s required skills that you have listed. You need at least 60% to be eligible, so keep your skills updated.'],
    ['Eligibility & policy', 'What is the one-offer policy?', pol.one ? `Once you are selected by a company you can only apply to jobs that pay at least <b>${pol.dream}&times;</b> your best offer. This keeps seats open for other students.` : 'Your placement cell currently allows students to apply to any job even after receiving an offer.'],
    ['Interviews & drives', 'How do I know when my interview is?', 'You get a notification the moment an interview is scheduled. Everything is also on the <a href="#/interviews">Interviews &amp; Calendar</a> page, where you can add events to your phone calendar.'],
    ['Interviews & drives', 'How do I register for a campus drive?', 'Open Interviews &amp; Calendar, find the drive under Placement drives and tap Register. You can cancel until the registration deadline.'],
    ['Account', 'I forgot my password', 'On the login page choose Forgot password, enter your email and use the code you receive to set a new one. If you are logged in, change it in <a href="#/settings">Settings</a>.'],
    ['Account', 'How do I switch to dark mode?', 'Tap the moon icon at the top, or open More &rarr; Appearance on your phone. Auto follows your device setting.'],
  ] as [string, string, string][];
};
const FAQ_CATS = ['Getting started', 'Applications', 'Eligibility & policy', 'Interviews & drives', 'Account'];
const HELP_TOPICS = ['Profile or resume', 'Applications', 'Interviews or drives', 'Technical problem', 'Something else'];

function faqList() {
  const q = (FV.q || '').toLowerCase().trim(), cat = FV.cat || '';
  const rows = faqs().filter(([c, t, a]) => (!cat || c === cat) && (!q || `${t} ${a}`.toLowerCase().includes(q)));
  return rows.length ? m(rows, ([c, t, a]) => `<details class="hp-q"><summary><span>${t}</span><i>${svg('<path d="m6 9 6 6 6-6"/>')}</i></summary><div>${a}</div></details>`)
    : `<div class="xp-empty"><b>No answers found</b><p>Try different words, or send us a message below.</p></div>`;
}

export function renderHelp() {
  ui.LF = faqList;
  const s = me(), pol = db.pol;
  return `<div class="xp-page hp-page">${head('Help & FAQ', 'Quick answers about applications, eligibility, interviews and your account')}
  <div class="hp-tiles"><a href="#/jobs"><b>Find jobs</b><span>Browse openings you are eligible for</span></a><a href="#/builder"><b>Build resume</b><span>Create a PDF in minutes</span></a><a href="#/readiness"><b>Check readiness</b><span>See what to improve</span></a><a href="#/interviews"><b>Calendar</b><span>Interviews and drives</span></a></div>
  <div class="xp-bar"><div class="xp-search">${svg('<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>')}<input class="fl" name="q" type="search" placeholder="Search help, for example resume or eligibility" value="${esc(FV.q)}" aria-label="Search help"></div></div>
  <div class="xp-seg wrap" role="group" aria-label="Topics"><button class="fl on" data-n="cat" data-v="" type="button">All</button>${m(FAQ_CATS, c => `<button class="fl" data-n="cat" data-v="${esc(c)}" type="button">${esc(c)}</button>`)}</div>
  <div class="xp-split two hp-main"><section id="lst" class="hp-list">${faqList()}</section>
  <aside class="hp-side"><section class="pn hp-pol"><h3>Placement policy</h3><ul><li><span>One-offer policy</span><b>${pol.one ? 'On' : 'Off'}</b></li>${pol.one ? `<li><span>Dream offer multiplier</span><b>${pol.dream}&times;</b></li>` : ''}<li><span>Skill match needed</span><b>60%</b></li><li><span>Resume to apply</span><b>Required</b></li></ul></section>
  <section class="pn"><h3>Still stuck? Message the placement cell</h3><form data-f="help" class="hp-form" novalidate><div class="hp-topic-field"><span class="hp-topic-label" id="help-topic-label">Topic</span><div class="application-select custom-select hp-topic-select" data-label="Topic"><button type="button" class="application-select-trigger" data-custom-select-toggle aria-label="Topic: ${esc(HELP_TOPICS[0])}" aria-haspopup="listbox" aria-controls="help-topic-options" aria-expanded="false"><span class="application-select-value">${esc(HELP_TOPICS[0])}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="application-select-menu" id="help-topic-options" data-custom-select-menu role="listbox" aria-labelledby="help-topic-label" aria-hidden="true">${m(HELP_TOPICS, (topic, i) => `<button type="button" class="application-select-option" role="option" aria-selected="${i === 0}" tabindex="-1" data-custom-select-option data-value="${esc(topic)}" data-label="${esc(topic)}"><span class="application-select-option-label">${esc(topic)}</span><i>${i === 0 ? '✓' : ''}</i></button>`)}</div><input type="hidden" name="topic" value="${esc(HELP_TOPICS[0])}" data-custom-select-value data-custom-select-initial-value="${esc(HELP_TOPICS[0])}"></div></div><label>Your message<textarea name="message" rows="4" maxlength="1500" required placeholder="Tell us what happened and what you expected"></textarea></label><button class="btn fill full" type="submit">Send message</button><small class="mu">We will reply on ${esc(s.e)}.</small></form></section></aside></div></div>`;
}

F.help = async (v: any, f: HTMLFormElement) => {
  const s = me(), msg = String(v.message || '').trim();
  if (!msg) return toast('Please write your message first.');
  const btn = f.querySelector('button[type=submit]') as HTMLButtonElement; btn.disabled = true;
  try {
    await api('POST', '/public/contact', {name: s.n, email: s.e, message: `[${v.topic}] ${msg}`});
    f.reset(); toast('Message sent. The placement cell will get back to you.');
  } catch (e: any) { toast(e.error || 'Could not send your message.'); }
  btn.disabled = false;
};
