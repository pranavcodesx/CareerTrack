/* Student AI pages: AI Job Matches, Career Paths, Resume Analyzer, Aptitude Tests (list, exam, result),
   plus the notification settings card and the placement prediction card. */
import {$, $$, esc, m, db, api, co, left, toast, ask, A, F, FV, head, ui} from './core';
import {logo} from './extras';

const svg = (p: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  check: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', dot: '<circle cx="12" cy="12" r="8"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h5"/>', flag: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 0 2 2h12"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 0 0 4 0"/>',
};
const pcTone = (n: number) => n >= 75 ? 'g' : n >= 55 ? 'b' : n >= 35 ? 'o' : 'r';
const jobById = (id: number) => db.jobs.find(j => j.id == id);
const empty = (t: string, s: string, icon = I.star) => `<div class="xp-empty">${svg(icon)}<b>${t}</b><p>${s}</p></div>`;
const loading = (n = 3) => Array.from({length: n}, () => '<div class="xp-skel tall"></div>').join('');
const fail = (e: any) => `<div class="xp-empty"><b>${esc(e?.error || 'Something went wrong')}</b><p>Please try again in a moment.</p></div>`;

function ring(n: number, label = '', cls = '') {
  const r = 42, c = 2 * Math.PI * r;
  return `<svg class="ai-ring ${cls} ${pcTone(n)}" viewBox="0 0 100 100" role="img" aria-label="${n} out of 100"><circle cx="50" cy="50" r="${r}" class="bg"/><circle cx="50" cy="50" r="${r}" class="fg" stroke-dasharray="${(c * n / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="${label ? 49 : 56}" text-anchor="middle" class="n">${n}</text>${label ? `<text x="50" y="66" text-anchor="middle" class="u">${label}</text>` : ''}</svg>`;
}

/* ================================================================ AI JOB MATCHES */
interface Match { job: number; score: number; eligible: boolean; missing: string[]; blockers: string[]; reasons: string[]; parts: Record<string, number>; applied: boolean; saved: boolean; days: number; }
let matches: Match[] = [];

function matchCard(x: Match) {
  const j = jobById(x.job); if (!j) return '';
  const c = co(j.c);
  return `<article class="ai-match ${x.eligible ? '' : 'inel'}"><div class="ai-match-top">${logo(c, 'xp-logo lg')}<div class="ai-match-t"><h4>${esc(j.t)}</h4><p>${esc(c?.n || '')} · ${esc(j.l)} · ${esc(j.pk)}</p></div>${ring(x.score, 'match', 'sm')}</div>
    <div class="ai-why"><b>Why this match</b>${x.reasons.length ? `<ul>${m(x.reasons, r => `<li>${svg(I.check)}${esc(r)}</li>`)}</ul>` : '<p class="mu">A general fit based on your profile.</p>'}</div>
    ${x.missing.length ? `<div class="ai-miss"><b>Skills to add</b><div class="xp-tags">${m(x.missing.slice(0, 5), k => `<span>${esc(k)}</span>`)}</div></div>` : ''}
    ${!x.eligible ? `<p class="ai-block">${svg(I.x)}${esc(x.blockers[0] || 'Not eligible right now')}</p>` : ''}
    <div class="ai-match-f"><span class="${x.days <= 3 ? 'urgent' : ''}">${svg(I.clock)}${x.days <= 0 ? 'Last day' : x.days + ' day' + (x.days > 1 ? 's' : '') + ' left'}</span><a class="btn ${x.eligible ? 'fill' : ''} sm" href="#/job/${j.id}">${x.eligible ? 'View and apply' : 'View details'}</a></div></article>`;
}

function matchList() {
  const only = FV.el === '1';
  const list = matches.filter(x => !only || x.eligible);
  return list.length ? `<div class="ai-grid">${m(list, matchCard)}</div>` : empty('No matches to show', only ? 'Turn off "Eligible only" to see jobs you are close to qualifying for.' : 'Complete your profile and add skills to get matches.');
}

export function renderMatches() {
  ui.LF = matchList;
  queueMicrotask(async () => {
    const box = $('#lst'); if (!box) return;
    try {
      const d = await api('GET', '/student/ai/recommendations?limit=12') as {items: Match[]};
      matches = d.items;
      if ($('#lst')) { $('#lst').innerHTML = matchList(); $('#ai-n') && ($('#ai-n').textContent = String(matches.filter(x => x.eligible).length)); }
    } catch (e) { if ($('#lst')) $('#lst').innerHTML = fail(e); }
  });
  return `<div class="xp-page">${head('AI Job Matches', 'Jobs ranked for you by comparing your skills, projects, marks and interests with every open job')}
  <div class="xr-note soft ai-note">${svg(I.star)}<span><b><span id="ai-n">-</span> strong matches</b> you can apply to today. Scores combine skills (35%), profile similarity (15%), your preferences (15%), marks (10%), past activity (10%), hiring history for your department (10%) and freshness (5%).</span></div>
  <div class="xp-bar"><div class="xp-seg" role="group" aria-label="Filter"><button class="fl on" data-n="el" data-v="" type="button">All matches</button><button class="fl" data-n="el" data-v="1" type="button">Eligible only</button></div></div>
  <div id="lst">${loading(4)}</div></div>`;
}

/* ================================================================ CAREER PATHS */
interface Career { id: string; name: string; area: string; about: string; pay: string; fit: number; have: string[]; missing: string[]; nice: string[]; steps: string[]; open_jobs: number; resources: {id: number; title: string; type: string}[]; why: string[]; }

export function renderCareers() {
  queueMicrotask(async () => {
    const box = $('#cr-body'); if (!box) return;
    try {
      const d = await api('GET', '/student/ai/careers') as {items: Career[]};
      if (!$('#cr-body')) return;
      box.innerHTML = d.items.map((c, i) => `<article class="ai-career ${i === 0 ? 'top' : ''}"><div class="ai-career-h">${ring(c.fit, 'fit', 'sm')}<div><span class="ai-badge">${i === 0 ? 'Best fit for you' : esc(c.area)}</span><h3>${esc(c.name)}</h3><p>${esc(c.about)}</p><small>Typical package ${esc(c.pay)}${c.open_jobs ? ` · <a href="#/jobs">${c.open_jobs} open job${c.open_jobs > 1 ? 's' : ''} now</a>` : ''}</small></div></div>
        <div class="ai-career-b"><div><b>Why it suits you</b><ul>${m(c.why, w => `<li>${svg(I.check)}${esc(w)}</li>`)}</ul></div>
          <div><b>Skills you have</b><div class="xp-tags">${c.have.length ? m(c.have, k => `<span class="ok">${esc(k)}</span>`) : '<span>None yet</span>'}</div><b class="gap">Learn next</b><div class="xp-tags">${c.missing.length ? m(c.missing, k => `<span class="no">${esc(k)}</span>`) : '<span class="ok">All core skills covered</span>'}</div></div>
          <div><b>Your roadmap</b><ol>${m(c.steps, s => `<li>${esc(s)}</li>`)}</ol>${c.resources.length ? `<b class="gap">Resources</b><div class="ai-res">${m(c.resources, r => `<a href="#/resources">${svg(I.book)}${esc(r.title)}</a>`)}</div>` : ''}</div></div></article>`).join('');
    } catch (e) { if ($('#cr-body')) $('#cr-body').innerHTML = fail(e); }
  });
  return `<div class="xp-page">${head('Career Paths', 'Roles that suit your skills, department and interests, with a short roadmap for each')}<div id="cr-body" class="ai-careers">${loading(3)}</div></div>`;
}

/* ================================================================ RESUME ANALYZER */
interface Analysis { score: number; band: string; breakdown: {k: string; v: number; max: number}[]; stats: {words: number; pages: number; action_verbs: number; metrics: number; skills: number};
  sections: Record<string, boolean>; contact: Record<string, boolean>; skills_found: string[]; profile_gap: string[]; resume_gap: string[]; file: string;
  target: null | {job: number; title: string; company: string; skills_found: string[]; skills_missing: string[]; coverage: number; similarity: number};
  market_missing: string[]; tips: {level: string; text: string}[]; }

function analysisHtml(a: Analysis) {
  const tip = (t: {level: string; text: string}) => `<li class="t-${t.level}"><i>${svg(t.level === 'high' ? I.x : t.level === 'medium' ? I.bolt : I.dot)}</i><span><b>${t.level === 'high' ? 'Fix this' : t.level === 'medium' ? 'Improve' : 'Tip'}</b>${esc(t.text)}</span></li>`;
  const names: Record<string, string> = {summary: 'Summary', education: 'Education', experience: 'Experience', projects: 'Projects', skills: 'Skills', certifications: 'Certifications', achievements: 'Achievements'};
  const chk = (ok: boolean, t: string) => `<li class="${ok ? 'ok' : ''}">${svg(ok ? I.check : I.x)}${t}</li>`;
  return `<section class="pn ai-score"><div class="ai-score-r">${ring(a.score, a.band)}</div><div class="ai-score-b"><h2>${a.score >= 80 ? 'Your resume is in great shape' : a.score >= 65 ? 'A good resume with room to grow' : a.score >= 45 ? 'Needs a few important fixes' : 'Needs work before you apply'}</h2><p class="mu">Checked <b>${esc(a.file)}</b>: ${a.stats.words} words${a.stats.pages ? `, ${a.stats.pages} page${a.stats.pages > 1 ? 's' : ''}` : ''}, ${a.stats.skills} skills found, ${a.stats.action_verbs} action verbs and ${a.stats.metrics} measurable results.</p>
    <div class="rd-bars">${m(a.breakdown, b => `<div class="rd-bar"><div><span>${b.k}</span><b>${b.v}/${b.max}</b></div><i><u style="width:${Math.round(b.v / b.max * 100)}%"></u></i></div>`)}</div></div></section>
  ${a.target ? `<section class="pn ai-target"><div>${ring(a.target.coverage, 'keywords', 'sm')}</div><div><h3>Match with ${esc(a.target.title)}</h3><p class="mu">${esc(a.target.company)} · text similarity ${a.target.similarity}%</p>
    ${a.target.skills_missing.length ? `<b>Add these keywords if you have them</b><div class="xp-tags">${m(a.target.skills_missing, k => `<span class="no">${esc(k)}</span>`)}</div>` : '<p class="ai-okline">Your resume already covers every required skill for this job.</p>'}${a.target.skills_found.length ? `<b class="gap">Already there</b><div class="xp-tags">${m(a.target.skills_found, k => `<span class="ok">${esc(k)}</span>`)}</div>` : ''}</div></section>` : ''}
  <div class="xp-split two"><section class="pn"><h3>What to fix</h3>${a.tips.length ? `<ul class="ai-tips">${m(a.tips, tip)}</ul>` : '<p class="mu">No issues found.</p>'}</section>
    <section class="pn"><h3>Checklist</h3><ul class="ai-chk">${m(Object.keys(names), k => chk(a.sections[k], names[k] + ' section'))}${chk(a.contact.email, 'Email address')}${chk(a.contact.phone, 'Phone number')}${chk(a.contact.github, 'GitHub link')}${chk(a.contact.linkedin, 'LinkedIn link')}</ul></section></div>
  <section class="pn"><h3>Skills found in your resume</h3><div class="xp-tags">${a.skills_found.length ? m(a.skills_found, k => `<span class="ok">${esc(k)}</span>`) : '<span>None detected</span>'}</div>
    ${a.profile_gap.length ? `<p class="ai-gap"><b>On your profile but missing in the resume:</b> ${a.profile_gap.map(esc).join(', ')}</p>` : ''}${a.resume_gap.length ? `<p class="ai-gap"><b>In the resume but missing on your profile:</b> ${a.resume_gap.map(esc).join(', ')}</p>` : ''}</section>`;
}

async function runAnalysis(jobId = '') {
  const box = $('#ra-out'); if (!box) return;
  box.innerHTML = loading(2);
  try {
    const a = await api('POST', '/student/ai/resume-analysis', jobId ? {job_id: jobId} : {}) as Analysis;
    if ($('#ra-out')) $('#ra-out').innerHTML = analysisHtml(a);
  } catch (e: any) { if ($('#ra-out')) $('#ra-out').innerHTML = `<div class="xp-empty">${svg(I.doc)}<b>${esc(e?.error || 'Could not analyse the resume')}</b><p>You can fix this in My Profile or create a new resume in the Resume Builder.</p><a class="btn fill sm" href="#/profile">Open My Profile</a></div>`; }
}

let raJobId = '';
function setRaJobDropdown(open: boolean, focusOption = false) {
  const root = $('#ra-job-select') as HTMLElement | null;
  if (!root) return;
  const trigger = $('#ra-job-trigger', root) as HTMLButtonElement;
  const options = $$('[data-ra-job-option]', root) as HTMLButtonElement[];
  root.classList.toggle('open', open);
  trigger.setAttribute('aria-expanded', String(open));
  $('#ra-job-options', root)?.setAttribute('aria-hidden', String(!open));
  options.forEach(option => option.tabIndex = open ? 0 : -1);
  if (open && focusOption) {
    (options.find(option => option.getAttribute('aria-selected') === 'true') || options[0])?.focus();
  }
}

document.addEventListener('click', event => {
  const target = event.target as HTMLElement;
  const root = $('#ra-job-select') as HTMLElement | null;
  const trigger = target.closest('#ra-job-trigger') as HTMLButtonElement | null;
  const option = target.closest('[data-ra-job-option]') as HTMLButtonElement | null;
  if (!root) return;
  if (trigger) {
    setRaJobDropdown(!root.classList.contains('open'));
    return;
  }
  if (option && root.contains(option)) {
    raJobId = option.dataset.jobId || '';
    $('.application-select-value', root).textContent = $('span', option).textContent || '';
    $$('[data-ra-job-option]', root).forEach(item => {
      const selected = item === option;
      item.setAttribute('aria-selected', String(selected));
      $('i', item).textContent = selected ? '✓' : '';
    });
    setRaJobDropdown(false);
    runAnalysis(raJobId);
    return;
  }
  if (!root.contains(target)) setRaJobDropdown(false);
});

document.addEventListener('keydown', event => {
  const target = event.target as HTMLElement;
  const trigger = target.closest('#ra-job-trigger') as HTMLButtonElement | null;
  const option = target.closest('[data-ra-job-option]') as HTMLButtonElement | null;
  const root = $('#ra-job-select') as HTMLElement | null;
  if (!root) return;
  if (trigger) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setRaJobDropdown(true, true);
    } else if (event.key === 'Escape' && root.classList.contains('open')) {
      event.preventDefault();
      setRaJobDropdown(false);
    }
    return;
  }
  if (!option || !root.contains(option)) return;
  if (event.key === 'Tab') {
    setRaJobDropdown(false);
    return;
  }
  const options = $$('[data-ra-job-option]', root) as HTMLButtonElement[];
  const index = options.indexOf(option);
  if (event.key === 'Escape') {
    event.preventDefault();
    setRaJobDropdown(false);
    $('#ra-job-trigger', root).focus();
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    options[(index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length]?.focus();
  } else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    options[event.key === 'Home' ? 0 : options.length - 1]?.focus();
  }
});

export function renderResumeAI() {
  const s = db.st[0], open = db.jobs.filter(j => left(j.dl) >= 0);
  raJobId = '';
  if (!s.rs) queueMicrotask(() => undefined); else queueMicrotask(() => runAnalysis());
  return `<div class="xp-page">${head('Resume Analyzer', 'Checks your uploaded resume the way recruiter software does, and tells you what to fix')}
  ${s.rs ? `<div class="xp-bar"><div class="ai-sel"><span>Compare with a job</span><div class="application-select ra-job-select" id="ra-job-select"><button type="button" class="application-select-trigger" id="ra-job-trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="ra-job-options" aria-label="Compare with a job"><span class="application-select-icon" aria-hidden="true">▣</span><span class="application-select-value">No specific job</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button><div class="application-select-menu" id="ra-job-options" role="listbox" aria-label="Available jobs" aria-hidden="true"><button type="button" class="application-select-option" role="option" aria-selected="true" tabindex="-1" data-ra-job-option data-job-id=""><span>No specific job</span><i aria-hidden="true">✓</i></button>${m(open, j => `<button type="button" class="application-select-option" role="option" aria-selected="false" tabindex="-1" data-ra-job-option data-job-id="${j.id}"><span>${esc(j.t)} · ${esc(co(j.c)?.n || '')}</span><i aria-hidden="true"></i></button>`)}</div></div></div><button class="btn" data-a="raRun">Analyse again</button></div><div id="ra-out">${loading(2)}</div>`
    : empty('No resume uploaded yet', 'Upload your resume in My Profile, or build one in the Resume Builder, then come back for a detailed check.', I.doc) + '<div class="ai-cta"><a class="btn fill" href="#/profile">Upload resume</a><a class="btn" href="#/builder">Build a resume</a></div>'}</div>`;
}
A.raRun = () => runAnalysis(raJobId);

/* ================================================================ PLACEMENT PREDICTION (shown on the Readiness page) */
interface Pred { probability: number; band: string; placed: boolean; strengths: {label: string; impact: number}[]; weaknesses: {label: string; impact: number; advice: string}[]; ideas: {label: string; gain: number}[]; model: {kind: string; students: number; placed: number; fit: number}; }

export async function loadPrediction() {
  const box = $('#rd-pred'); if (!box) return;
  try {
    const p = await api('GET', '/student/ai/prediction') as Pred;
    if (!$('#rd-pred')) return;
    box.innerHTML = `<div class="ai-pred"><div class="ai-pred-r">${ring(p.probability, 'chance')}<span class="rd-band ${pcTone(p.probability)}">${p.placed ? 'Already placed' : p.band + ' outlook'}</span></div>
      <div class="ai-pred-b"><h3>Placement outlook</h3><p class="mu">${p.placed ? 'You already have an offer. This estimate shows how strong your profile is.' : 'The chance that a student with your profile gets placed this season.'}</p>
      <div class="ai-cols"><div><b>What helps you</b>${p.strengths.length ? `<ul class="ai-chk">${m(p.strengths, s => `<li class="ok">${svg(I.check)}${esc(s.label)}</li>`)}</ul>` : '<p class="mu">Build up your profile to see strengths.</p>'}</div>
        <div><b>What holds you back</b>${p.weaknesses.length ? `<ul class="ai-chk">${m(p.weaknesses, s => `<li>${svg(I.x)}${esc(s.advice || s.label)}</li>`)}</ul>` : '<p class="mu">Nothing major.</p>'}</div></div>
      ${p.ideas.length ? `<b class="gap">What if you...</b><div class="ai-ideas">${m(p.ideas, i => `<span>${esc(i.label)} <em>+${i.gain}%</em></span>`)}</div>` : ''}
      <small class="mu ai-fine">${p.model.kind === 'trained' ? `Learned from ${p.model.students} students (${p.model.placed} placed).` : `Based on a standard scoring formula. It will learn from real results as more students are placed.`} This is an estimate, not a promise.</small></div></div>`;
  } catch (e) { if ($('#rd-pred')) $('#rd-pred').innerHTML = fail(e); }
}

/* ================================================================ MARKET DEMAND (Readiness page) */
interface Market { jobs_considered: number; coverage: number; top: {skill: string; jobs: number; have: boolean; share: number}[]; priority: {skill: string; jobs: number}[];
  role: null | {id: string; name: string; have: string[]; missing: string[]; nice: string[]; steps: string[]}; roles: {id: string; name: string}[]; }

export async function loadMarket(role = '') {
  const box = $('#rd-market'); if (!box) return;
  try {
    const d = await api('GET', '/student/ai/skill-market' + (role ? `?role=${encodeURIComponent(role)}` : '')) as Market;
    if (!$('#rd-market')) return;
    const max = Math.max(1, ...d.top.map(x => x.jobs));
    box.innerHTML = `<div class="ai-market"><div><h3>Skills the market asks for</h3><p class="mu">Across ${d.jobs_considered} open jobs for your department. You cover <b>${d.coverage}%</b> of that demand.</p>
      <div class="ai-bars">${m(d.top.slice(0, 8), x => `<div class="${x.have ? 'have' : ''}"><span>${esc(x.skill)}</span><i><u style="width:${Math.round(x.jobs / max * 100)}%"></u></i><b>${x.jobs}</b><em>${x.have ? 'You have it' : 'Missing'}</em></div>`)}</div></div>
      <div><h3>Gap for a target role</h3><div class="ai-sel"><span>Choose a role</span><div class="application-select custom-select rd-role-select" data-label="Target role" data-custom-select-action="rdRole">
       <button type="button" class="application-select-trigger" data-custom-select-toggle aria-label="Target role: ${esc(d.role?.name || 'Select a role')}" aria-haspopup="listbox" aria-controls="rd-role-options" aria-expanded="false"><span class="application-select-value">${esc(d.role?.name || 'Select a role')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
       <div class="application-select-menu" id="rd-role-options" data-custom-select-menu role="listbox" aria-label="Target role" aria-hidden="true">
         <button type="button" class="application-select-option" role="option" aria-selected="${!d.role}" tabindex="-1" data-custom-select-option data-value="" data-label="Select a role"><span class="application-select-option-label">Select a role</span><i>${d.role ? '' : '✓'}</i></button>
         ${m(d.roles, r => `<button type="button" class="application-select-option" role="option" aria-selected="${d.role?.id === r.id}" tabindex="-1" data-custom-select-option data-value="${esc(r.id)}" data-label="${esc(r.name)}"><span class="application-select-option-label">${esc(r.name)}</span><i>${d.role?.id === r.id ? '✓' : ''}</i></button>`)}
       </div></div></div>
      ${d.role ? `<b>You have</b><div class="xp-tags">${d.role.have.length ? m(d.role.have, k => `<span class="ok">${esc(k)}</span>`) : '<span>None of the core skills yet</span>'}</div><b class="gap">Learn next</b><div class="xp-tags">${d.role.missing.length ? m(d.role.missing, k => `<span class="no">${esc(k)}</span>`) : '<span class="ok">All core skills covered</span>'}</div><b class="gap">Roadmap</b><ol class="ai-ol">${m(d.role.steps, s => `<li>${esc(s)}</li>`)}</ol>` : '<p class="mu">Pick a role to see exactly which skills to learn and in what order.</p>'}</div></div>`;
  } catch (e) { if ($('#rd-market')) $('#rd-market').innerHTML = fail(e); }
}
A.rdRole = (role: string) => loadMarket(role);

/* ================================================================ APTITUDE TESTS: LIST */
interface TestRow { id: number; title: string; ds: string; cat: string; dur: number; pass: number; neg: number; nq: number; marks: number; sections: string[]; win: string; opens: number; closes: number;
  max: number; left: number; run: number; best: number | null; attempts: {id: number; pc: number; done: boolean; passed: boolean; at: number}[]; }

const when = (t: number) => new Date(t).toLocaleString('en-IN', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'});

function testCard(t: TestRow) {
  const done = t.attempts.filter(a => a.done);
  const action = t.run ? `<a class="btn fill" href="#/test/${t.id}">Resume test</a>`
    : t.win === 'upcoming' ? `<span class="b applied">Opens ${when(t.opens)}</span>` : t.win === 'closed' ? '<span class="b closed">Closed</span>'
      : t.left > 0 ? `<a class="btn fill" href="#/test/${t.id}">${done.length ? 'Retake test' : 'Start test'}</a>` : '<span class="b closed">No attempts left</span>';
  return `<article class="ai-test"><div class="ai-test-h"><span class="ai-badge">${esc(t.cat)}</span>${t.best !== null ? `<span class="ai-best ${t.best >= t.pass ? 'ok' : ''}">Best ${t.best}%</span>` : ''}</div><h3>${esc(t.title)}</h3><p>${esc(t.ds)}</p>
    <div class="ai-test-m"><span>${svg(I.clock)}${t.dur} min</span><span>${svg(I.doc)}${t.nq} questions</span><span>${svg(I.check)}Pass ${t.pass}%</span>${t.neg ? `<span>${svg(I.x)}-${t.neg} per wrong</span>` : ''}</div>
    <div class="xp-tags">${m(t.sections, s => `<span>${esc(s)}</span>`)}</div>
    ${t.closes && t.win === 'open' ? `<small class="mu">Closes ${when(t.closes)}</small>` : ''}
    ${done.length ? `<div class="ai-hist">${m(done.slice(0, 3), a => `<a href="#/result/${a.id}"><span>${when(a.at)}</span><b class="${a.passed ? 'ok' : 'no'}">${a.pc}% ${a.passed ? 'Passed' : 'Not passed'}</b></a>`)}</div>` : ''}
    <div class="ai-test-f"><small class="mu">${t.left} of ${t.max} attempt${t.max > 1 ? 's' : ''} left</small>${action}</div></article>`;
}

export function renderTests() {
  queueMicrotask(async () => {
    const box = $('#ts-body'); if (!box) return;
    try {
      const d = await api('GET', '/student/tests') as {items: TestRow[]};
      if (!$('#ts-body')) return;
      const taken = d.items.flatMap(t => t.attempts.filter(a => a.done));
      const avg = taken.length ? Math.round(taken.reduce((s, a) => s + a.pc, 0) / taken.length) : null;
      box.innerHTML = `<div class="xp-stats three"><div class="xp-stat p"><span>${svg(I.doc)}</span><div><b>${d.items.length}</b><small>Tests available</small></div></div><div class="xp-stat g"><span>${svg(I.check)}</span><div><b>${taken.length}</b><small>Attempts finished</small></div></div><div class="xp-stat o"><span>${svg(I.star)}</span><div><b>${avg === null ? '-' : avg + '%'}</b><small>Average score</small></div></div></div>
        ${d.items.length ? `<div class="ai-tests">${m(d.items, testCard)}</div>` : empty('No tests yet', 'Tests published by the placement cell will appear here.', I.doc)}`;
    } catch (e) { if ($('#ts-body')) $('#ts-body').innerHTML = fail(e); }
  });
  return `<div class="xp-page ts-page">${head('Aptitude Tests', 'Practise quantitative, logical, verbal and technical tests like the ones companies use')}<div id="ts-body">${loading(2)}</div></div>`;
}

/* ================================================================ EXAM RUNNER */
interface Q { id: number; sec: string; q: string; o: string[]; m: number; }
interface Run { attempt: number; test: {id: number; title: string; dur: number; neg: number; pass: number}; qs: Q[]; answers: Record<string, number>; marked: Set<number>; idx: number; end: number; tabs: number; dirty: boolean; busy: boolean; }
let run: Run | null = null, tick = 0, saver = 0, saveT = 0;

const stopRun = () => { clearInterval(tick); clearInterval(saver); clearTimeout(saveT); tick = saver = saveT = 0; };
const mmss = (s: number) => `${pad2(Math.floor(s / 3600)) !== '00' ? pad2(Math.floor(s / 3600)) + ':' : ''}${pad2(Math.floor(s % 3600 / 60))}:${pad2(s % 60)}`;
const pad2 = (n: number) => String(n).padStart(2, '0');
const secsLeft = () => run ? Math.max(0, Math.round((run.end - Date.now()) / 1000)) : 0;

async function saveNow() {
  if (!run || !run.dirty) return;
  const r = run; r.dirty = false;
  try { await api('POST', `/student/attempts/${r.attempt}/save`, {answers: r.answers, tabs: r.tabs}); } catch { r.dirty = true; }
}
const queueSave = () => { if (run) { run.dirty = true; clearTimeout(saveT); saveT = window.setTimeout(saveNow, 700); } };

function drawExam() {
  const r = run, root = $('#ex-root'); if (!r || !root) return;
  const q = r.qs[r.idx], chosen = r.answers[String(q.id)], answered = Object.keys(r.answers).length, marked = r.marked.has(q.id);
  const left = secsLeft();
  root.innerHTML = `<div class="ex">
    <header class="ex-bar"><div><b>${esc(r.test.title)}</b><small>Question ${r.idx + 1} of ${r.qs.length} · ${answered} answered</small></div><div class="ex-time ${left < 300 ? 'low' : ''}" id="ex-time" role="timer" aria-live="off">${svg(I.clock)}${mmss(left)}</div></header>
    <div class="ex-prog"><u style="width:${Math.round(answered / r.qs.length * 100)}%"></u></div>
    <div class="ex-main"><section class="ex-q"><div class="ex-q-h"><span class="ai-badge">${esc(q.sec)}</span><span class="mu">${q.m} mark${q.m > 1 ? 's' : ''}${r.test.neg ? ` · -${(r.test.neg * q.m).toFixed(2).replace(/\.?0+$/, '')} for a wrong answer` : ''}</span></div>
      <h2>${esc(q.q)}</h2><div class="ex-opts" role="radiogroup" aria-label="Answer options">${m(q.o, (o, i) => `<button type="button" role="radio" aria-checked="${chosen === i}" class="${chosen === i ? 'on' : ''}" data-a="exOpt" data-i="${i}"><i>${String.fromCharCode(65 + i)}</i><span>${esc(o)}</span></button>`)}</div>
      <div class="ex-nav"><button class="btn" data-a="exPrev" ${r.idx === 0 ? 'disabled' : ''}>Previous</button><button class="btn ${marked ? 'on' : ''}" data-a="exMark">${marked ? 'Marked for review' : 'Mark for review'}</button><button class="btn" data-a="exClear" ${chosen === undefined ? 'disabled' : ''}>Clear</button>
        ${r.idx < r.qs.length - 1 ? '<button class="btn fill" data-a="exNext">Save and next</button>' : '<button class="btn fill" data-a="exSubmit">Finish test</button>'}</div></section>
    <aside class="ex-pal"><b>Questions</b><div class="ex-grid">${m(r.qs, (x, i) => `<button type="button" class="${i === r.idx ? 'cur' : ''} ${r.answers[String(x.id)] !== undefined ? 'ans' : ''} ${r.marked.has(x.id) ? 'mk' : ''}" data-a="exGo" data-n="${i}" aria-label="Question ${i + 1}">${i + 1}</button>`)}</div>
      <div class="ex-key"><span><i class="ans"></i>Answered</span><span><i class="mk"></i>Marked</span><span><i></i>Not answered</span></div><button class="btn fill full" data-a="exSubmit">Submit test</button></aside></div></div>`;
}

function updateTimer() {
  const left = secsLeft(), el = $('#ex-time');
  if (el) { el.innerHTML = `${svg(I.clock)}${mmss(left)}`; el.classList.toggle('low', left < 300); }
  if (left <= 0 && run && !run.busy) { toast('Time is up. Submitting your test.'); finish(true); }
}

async function finish(auto = false) {
  const r = run; if (!r || r.busy) return;
  r.busy = true; stopRun();
  try {
    await api('POST', `/student/attempts/${r.attempt}/submit`, {answers: r.answers, tabs: r.tabs});
    run = null; removeEventListener('beforeunload', warn);
    location.hash = `#/result/${r.attempt}`;
  } catch (e: any) { r.busy = false; toast(e?.error || 'Could not submit. Check your internet and try again.'); if (!auto) tick = window.setInterval(updateTimer, 1000); }
}
const warn = (e: BeforeUnloadEvent) => { if (run) { e.preventDefault(); e.returnValue = ''; } };

document.addEventListener('visibilitychange', () => {
  if (document.hidden && run && !run.busy) { run.tabs++; queueSave(); toast(`Tab switch recorded (${run.tabs}). Stay on this page during the test.`); }
});
addEventListener('hashchange', () => { if (run && !location.hash.startsWith('#/test/')) { stopRun(); saveNow(); run = null; removeEventListener('beforeunload', warn); } });

export function renderExam(id?: string) {
  stopRun(); run = null;
  queueMicrotask(async () => {
    const root = $('#ex-root'); if (!root) return;
    try {
      const d = await api('POST', `/student/tests/${id}/start`) as {attempt: number; test: Run['test']; left: number; answers: Record<string, number>; tabs: number; questions: Q[]};
      if (!$('#ex-root')) return;
      run = {attempt: d.attempt, test: d.test, qs: d.questions, answers: d.answers || {}, marked: new Set(), idx: 0, end: Date.now() + d.left * 1000, tabs: d.tabs, dirty: false, busy: false};
      addEventListener('beforeunload', warn);
      drawExam();
      tick = window.setInterval(updateTimer, 1000);
      saver = window.setInterval(saveNow, 20000);
    } catch (e: any) { root.innerHTML = `<div class="xp-empty"><b>${esc(e?.error || 'Could not start the test')}</b><p>Go back to the tests list and try again.</p><a class="btn fill sm" href="#/tests">Back to tests</a></div>`; }
  });
  return `<div class="xp-page ex-page"><div id="ex-root">${loading(2)}</div></div>`;
}
A.exOpt = (d: any) => { if (!run) return; const q = run.qs[run.idx]; run.answers[String(q.id)] = +d.i; queueSave(); navigator.vibrate?.(6); drawExam(); };
A.exClear = () => { if (!run) return; delete run.answers[String(run.qs[run.idx].id)]; queueSave(); drawExam(); };
A.exMark = () => { if (!run) return; const id = run.qs[run.idx].id; run.marked.has(id) ? run.marked.delete(id) : run.marked.add(id); drawExam(); };
A.exNext = () => { if (run && run.idx < run.qs.length - 1) { run.idx++; drawExam(); scrollTo({top: 0}); } };
A.exPrev = () => { if (run && run.idx > 0) { run.idx--; drawExam(); scrollTo({top: 0}); } };
A.exGo = (d: any) => { if (run) { run.idx = +d.n; drawExam(); scrollTo({top: 0}); } };
A.exSubmit = () => {
  if (!run) return;
  const un = run.qs.length - Object.keys(run.answers).length, mk = run.marked.size;
  ask(`${un ? `You have ${un} unanswered question${un > 1 ? 's' : ''}. ` : 'You answered every question. '}${mk ? `${mk} marked for review. ` : ''}Submit the test now? You cannot change answers afterwards.`, () => finish());
};

/* ================================================================ RESULT */
interface Result { attempt: {id: number; pc: number; sc: number; tt: number; ok: number; no: number; sk: number; passed: boolean}; test: {id: number; title: string; pass: number; neg: number; dur: number}; time: number; tabs: number;
  sections: {n: string; sc: number; tt: number; pc: number}[]; better_than: number | null; taken_by: number; review: {id: number; sec: string; q: string; o: string[]; you: number | null; ans: number; ex: string; m: number}[]; }
let review: Result['review'] = [];

function reviewList() {
  const f = FV.rv || '';
  const list = review.filter(q => f === 'wrong' ? q.you !== null && q.you !== q.ans : f === 'skipped' ? q.you === null : true);
  return list.length ? m(list, q => {
    const i = review.indexOf(q), state = q.you === null ? 'sk' : q.you === q.ans ? 'ok' : 'no';
    return `<article class="ai-rv ${state}"><div class="ai-rv-h"><b>Q${i + 1}</b><span class="ai-badge">${esc(q.sec)}</span><em>${state === 'ok' ? 'Correct' : state === 'no' ? 'Wrong' : 'Skipped'}</em></div><h4>${esc(q.q)}</h4>
      <ul>${m(q.o, (o, k) => `<li class="${k === q.ans ? 'right' : ''} ${k === q.you && k !== q.ans ? 'bad' : ''}"><i>${String.fromCharCode(65 + k)}</i>${esc(o)}${k === q.ans ? '<small>Correct answer</small>' : k === q.you ? '<small>Your answer</small>' : ''}</li>`)}</ul>${q.ex ? `<p class="ai-ex"><b>Explanation:</b> ${esc(q.ex)}</p>` : ''}</article>`;
  }) : empty('Nothing to show', 'No questions in this group.', I.check);
}

export function renderResult(id?: string) {
  ui.LF = reviewList;
  queueMicrotask(async () => {
    const box = $('#rs-body'); if (!box) return;
    try {
      const d = await api('GET', `/student/attempts/${id}/result`) as Result;
      if (!$('#rs-body')) return;
      review = d.review;
      const a = d.attempt, mins = Math.floor(d.time / 60), secs = d.time % 60;
      box.innerHTML = `<section class="pn ai-res-hero ${a.passed ? 'pass' : 'fail'}"><div>${ring(a.pc, a.passed ? 'passed' : 'not passed')}</div><div><span class="ai-badge">${esc(d.test.title)}</span><h2>${a.passed ? 'Well done, you passed.' : `You scored ${a.pc}%. The pass mark is ${d.test.pass}%.`}</h2>
        <p class="mu">${a.sc} out of ${a.tt} marks${d.better_than !== null ? ` · better than <b>${d.better_than}%</b> of ${d.taken_by - 1} other attempt${d.taken_by - 1 === 1 ? '' : 's'}` : ''} · finished in ${mins} min ${secs} s</p>
        <div class="ai-pills"><span class="ok">${a.ok} correct</span><span class="no">${a.no} wrong</span><span>${a.sk} skipped</span></div>${d.tabs ? `<p class="ai-warnline">${d.tabs} tab switch${d.tabs > 1 ? 'es were' : ' was'} recorded during this attempt.</p>` : ''}
        <div class="ai-cta"><a class="btn fill" href="#/tests">Back to tests</a></div></div></section>
        <section class="pn"><h3>Section-wise performance</h3><div class="rd-bars">${m(d.sections, s => `<div class="rd-bar"><div><span>${esc(s.n)}</span><b>${s.pc}%</b></div><i><u style="width:${s.pc}%"></u></i></div>`)}</div></section>
        <div class="xp-bar"><h3 class="ai-rv-t">Review your answers</h3><div class="xp-seg" role="group" aria-label="Filter"><button class="fl on" data-n="rv" data-v="" type="button">All</button><button class="fl" data-n="rv" data-v="wrong" type="button">Wrong</button><button class="fl" data-n="rv" data-v="skipped" type="button">Skipped</button></div></div><div id="lst" class="ai-rvs">${reviewList()}</div>`;
    } catch (e: any) { if ($('#rs-body')) $('#rs-body').innerHTML = `<div class="xp-empty"><b>${esc(e?.error || 'Could not load the result')}</b><a class="btn fill sm" href="#/tests">Back to tests</a></div>`; }
  });
  return `<div class="xp-page">${head('Test Result', 'See where you lost marks and learn from the explanations')}<div id="rs-body">${loading(2)}</div></div>`;
}

/* ================================================================ NOTIFICATION SETTINGS (card on the Settings page) */
export function notifyCard() {
  const np = (db as any).np || {email: true, sms: false}, ch = (db as any).nch || {email: 'console', sms: 'console'};
  const note = (k: 'email' | 'sms') => ch[k] === 'console' ? `<small class="mu">${k === 'email' ? 'Email server not connected yet, so messages are only shown in the server log.' : 'SMS service not connected yet, so messages are only logged.'}</small>` : '';
  return `<section class="pn ai-notify"><h3>${svg(I.bell)} Email and SMS alerts</h3><p class="mu">In-app notifications always stay on. Choose where else you want to hear about interviews, new jobs, deadlines and results.</p>
    <form data-f="notify" class="ai-nf"><label class="rb-tg"><input type="checkbox" name="email" ${np.email ? 'checked' : ''}><span></span><div><b>Email</b><small class="mu">Every notification, sent to ${esc(db.st[0].e)}</small>${note('email')}</div></label>
    <label class="rb-tg"><input type="checkbox" name="sms" ${np.sms ? 'checked' : ''}><span></span><div><b>SMS</b><small class="mu">Only important updates (interviews, selection, drives, deadlines) to ${esc(db.st[0].ph || 'your mobile')}</small>${note('sms')}</div></label>
    <button class="btn fill" type="submit">Save alert settings</button></form></section>`;
}
F.notify = async (v: any, f: HTMLFormElement) => {
  const body = {email: !!(f.querySelector('[name=email]') as HTMLInputElement).checked, sms: !!(f.querySelector('[name=sms]') as HTMLInputElement).checked};
  try {
    const r = await api('PUT', '/student/notify-settings', body);
    (db as any).np = r.np; (db as any).nch = r.nch;
    toast('Alert settings saved');
  } catch (e: any) { toast(e?.error || 'Could not save settings'); }
  void v;
};
void $$;
