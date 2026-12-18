/* Admin pages for the AI / automation features: Aptitude Tests, Analytics, Recruiters (+ job approval), Message Centre. */
import {$, esc, m, db, api, call, ok, co, avatar, fd, ago, fld, sel, head, modal, ask, toast, pgr, FV, ui, A, F, DEPTS} from './core';
import {stat, empty, svg, download, dayLabel, dayKey, pad} from './extras';

const I = {
  doc: '<path d="M9 11l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 17h8"/>', users: '<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="8" r="3.5"/><path d="M21 21v-2a4 4 0 0 0-3-3.9M16 4.2a3.5 3.5 0 0 1 0 6.6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>', trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  dl: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>', trend: '<path d="m3 17 6-6 4 4 8-9M14 6h7v7"/>', check: '<path d="m5 12 5 5 9-10"/>', mail: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 7 9-7"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>', bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4m0 3h.01"/>',
  send: '<path d="m22 2-11 11M22 2l-7 20-4-9-9-4z"/>', build: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M15 9h3a2 2 0 0 1 2 2v10M2 21h20M8 7h3M8 11h3M8 15h3"/>',
};
const search = (ph: string) => `<div class="xa-search">${svg('<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>')}<input class="fl" name="q" type="search" placeholder="${ph}" aria-label="${ph}"></div>`;
const when = (t: number) => new Date(t).toLocaleString('en-IN', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'});
const loading = (n = 3) => Array.from({length: n}, () => '<div class="xa-skel"></div>').join('');
const fail = (e: any) => `<div class="xa-empty"><b>${esc(e?.error || 'Something went wrong')}</b><p>Please try again in a moment.</p></div>`;
const toLocal = (t: number) => { if (!t) return ''; const d = new Date(t); return `${dayKey(+d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const iso = (v: string) => v ? new Date(v).toISOString() : '';

/* ================================================================ APTITUDE TESTS: LIST */
interface TRow { id: number; title: string; ds: string; cat: string; dur: number; pass: number; neg: number; max: number; d: string[]; st: string; opens: number; closes: number; nq: number; marks: number; att: number; avg: number | null; rate: number | null; win: string; }
let tests: TRow[] = [];

function testCards() {
  const q = (FV.q || '').toLowerCase().trim(), s = FV.ts || '';
  const list = tests.filter(t => (!s || t.st === s) && (!q || `${t.title} ${t.cat}`.toLowerCase().includes(q)));
  if (!list.length) return empty('No tests here', 'Create a test, add questions, then publish it for students.', I.doc);
  return `<div class="xa-drives">${m(list, t => `<article class="xa-drive ${t.st === 'Draft' ? 'past' : ''}"><div class="xa-date ai-date"><b>${t.nq}</b><span>Qs</span></div>
    <div class="xa-drive-b"><div class="xa-drive-h"><h4>${esc(t.title)}</h4><span class="b ${t.st === 'Published' ? 'selected' : 'applied'}">${t.st}</span><span class="xa-chip">${esc(t.cat)}</span></div>
      <div class="xa-meta"><span>${svg(I.clock)}${t.dur} min</span><span>${svg(I.check)}Pass ${t.pass}%</span>${t.neg ? `<span>-${t.neg} per wrong</span>` : '<span>No negative marking</span>'}<span>${t.max} attempt${t.max > 1 ? 's' : ''}</span></div>
      <div class="xa-depts">${t.d.length ? m(t.d, x => `<i>${esc(x)}</i>`) : '<i class="all">All departments</i>'}</div>
      <div class="xa-reg"><div><b>${t.att}</b> finished${t.avg !== null ? ` · average <b>${t.avg}%</b> · ${t.rate}% passed` : ''}</div></div></div>
    <div class="xa-drive-a"><a class="btn sm" href="#/testd/${t.id}">Open</a><button class="btn sm" data-a="tsPub" data-id="${t.id}">${t.st === 'Published' ? 'Unpublish' : 'Publish'}</button><button class="ib" data-a="tsEdit" data-id="${t.id}" aria-label="Edit test">${svg(I.edit)}</button><button class="ib dn" data-a="tsDel" data-id="${t.id}" aria-label="Delete test">${svg(I.trash)}</button></div></article>`)}</div>`;
}

export function renderTests() {
  FV.ts = ''; ui.LF = testCards;
  queueMicrotask(async () => {
    try {
      const d = await api('GET', '/admin/tests') as {items: TRow[]};
      tests = d.items;
      if (!$('#ts-stats')) return;
      const att = tests.reduce((n, t) => n + t.att, 0), avgs = tests.filter(t => t.avg !== null);
      $('#ts-stats').innerHTML = `${stat(I.doc, tests.length, 'Tests', 'p')}${stat(I.check, tests.filter(t => t.st === 'Published').length, 'Published', 'g')}${stat(I.users, att, 'Attempts finished', 'b')}${stat(I.star, avgs.length ? Math.round(avgs.reduce((n, t) => n + (t.avg || 0), 0) / avgs.length) + '%' : '-', 'Average score', 'o')}`;
      $('#lst').innerHTML = testCards();
    } catch (e) { if ($('#lst')) $('#lst').innerHTML = fail(e); }
  });
  return `<div class="xa-page">${head('Aptitude Tests', 'Create timed MCQ tests, publish them, and see how students perform', `<button class="btn fill" data-a="tsNew">${svg(I.plus)}Create test</button>`)}
  <div class="xa-stats" id="ts-stats">${loading(4)}</div>
  <div class="xa-bar">${search('Search tests')}<div class="xa-seg" role="group" aria-label="Status"><button class="fl on" data-n="ts" data-v="" type="button">All</button><button class="fl" data-n="ts" data-v="Published" type="button">Published</button><button class="fl" data-n="ts" data-v="Draft" type="button">Drafts</button></div></div>
  <div id="lst">${loading(2)}</div></div>`;
}

const testForm = (t?: TRow) => `<div class="fg2">${fld('Test title', 't', t?.title || '', 'text', 'maxlength="140" required placeholder="General Aptitude Test"')}${sel('Category', 'cat', ['Aptitude', 'Technical', 'Verbal', 'Mixed'], t?.cat || 'Aptitude')}
  ${fld('Duration (minutes)', 'dur', t?.dur ?? 30, 'number', 'min="1" max="240" required')}${fld('Pass mark (%)', 'pass', t?.pass ?? 40, 'number', 'min="0" max="100" required')}
  ${fld('Negative marking (0 to 1)', 'neg', t?.neg ?? 0, 'number', 'min="0" max="1" step="0.05"')}${fld('Attempts allowed', 'max', t?.max ?? 5, 'number', 'min="1" max="10"')}
  ${fld('Opens at (optional)', 'opens', toLocal(t?.opens || 0), 'datetime-local')}${fld('Closes at (optional)', 'closes', toLocal(t?.closes || 0), 'datetime-local')}</div>
  <fieldset class="xa-deps"><legend>Open to departments <small>(none selected = everyone)</small></legend>${m(DEPTS, (x: string) => `<label class="xa-ck"><input type="checkbox" name="dep" value="${esc(x)}" ${t?.d.includes(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`)}</fieldset>
  <label>Description<textarea name="ds" rows="3" maxlength="800" placeholder="What the test covers and any instructions">${esc(t?.ds || '')}</textarea></label>`;
const testBody = (v: any, f: HTMLFormElement, st: string) => ({t: v.t, cat: v.cat, dur: +v.dur, pass: +v.pass, neg: +v.neg || 0, max: +v.max || 1, ds: v.ds, st, opens: iso(v.opens), closes: iso(v.closes),
  d: [...f.querySelectorAll<HTMLInputElement>('input[name=dep]:checked')].map(x => x.value)});

A.tsNew = () => modal('Create aptitude test', `<p class="mu">Create the test first, then add questions. Students see it only after you publish it.</p>${testForm()}`, async (v, f) => {
  const r = await call('POST', '/admin/tests', testBody(v, f, 'Draft')); if (r && r.id) { location.hash = `#/testd/${r.id}`; toast('Test created. Now add questions.'); } return ok(r);
}, 'Create test');
A.tsEdit = (d: any) => { const t = tests.find(x => x.id == d.id); if (t) modal('Edit test', testForm(t), async (v, f) => ok(await call('PUT', `/admin/tests/${d.id}`, testBody(v, f, t.st), 'Test updated')), 'Save changes'); };
A.tsPub = (d: any) => { const t = tests.find(x => x.id == d.id); if (!t) return; const pub = t.st !== 'Published'; call('PUT', `/admin/tests/${d.id}`, {t: t.title, cat: t.cat, dur: t.dur, pass: t.pass, neg: t.neg, max: t.max, ds: t.ds, d: t.d, st: pub ? 'Published' : 'Draft', opens: iso(toLocal(t.opens)), closes: iso(toLocal(t.closes))}, pub ? 'Test published' : 'Test unpublished'); };
A.tsDel = (d: any) => ask('Delete this test with all its questions and results?', () => call('DELETE', `/admin/tests/${d.id}`, undefined, 'Test deleted'));

/* ================================================================ APTITUDE TESTS: DETAIL */
interface Q { id: number; sec: string; q: string; o: string[]; ans: number; ex: string; m: number; acc: number | null; seen: number; }
interface Att { id: number; s: number; n: string; d: string; e: string; pc: number; sc: number; tt: number; ok: number; no: number; sk: number; tabs: number; at: number; time: number | null; done: boolean; passed: boolean; }
let detail: {test: TRow; questions: Q[]; attempts: Att[]} | null = null;
let tab = 'questions';

function detailBody() {
  const d = detail!; if (!d) return '';
  if (tab === 'results') {
    const done = d.attempts.filter(a => a.done);
    return done.length ? `<div class="xa-tw"><table class="xa-t"><thead><tr><th>Student</th><th>Department</th><th>Score</th><th>Correct</th><th>Wrong</th><th>Skipped</th><th>Time</th><th>Tab switches</th><th>Result</th></tr></thead><tbody>${m(done.sort((a, b) => b.pc - a.pc), a => `<tr><td data-l="Student"><div class="xa-who">${avatar({id: a.s, n: a.n, photo: ''} as any)}<div><a href="#/student/${a.s}"><b>${esc(a.n)}</b></a><span>${esc(a.e)}</span></div></div></td><td data-l="Department">${esc(a.d)}</td><td data-l="Score"><b>${a.pc}%</b> <small class="mu">${a.sc}/${a.tt}</small></td><td data-l="Correct">${a.ok}</td><td data-l="Wrong">${a.no}</td><td data-l="Skipped">${a.sk}</td><td data-l="Time">${a.time !== null ? Math.floor(a.time / 60) + 'm ' + (a.time % 60) + 's' : '-'}</td><td data-l="Tab switches">${a.tabs ? `<span class="b rejected">${a.tabs}</span>` : '0'}</td><td data-l="Result"><span class="b ${a.passed ? 'selected' : 'rejected'}">${a.passed ? 'Passed' : 'Not passed'}</span></td></tr>`)}</tbody></table></div>` : empty('No finished attempts yet', 'Results appear here as students complete the test.', I.users);
  }
  if (!d.questions.length) return empty('No questions yet', 'Add questions one by one, or paste many at once with Bulk import.', I.doc);
  return `<div class="ai-qs">${m(d.questions, (q, i) => `<article class="ai-q"><div class="ai-q-h"><b>Q${i + 1}</b><span class="xa-chip">${esc(q.sec)}</span><span class="mu">${q.m} mark${q.m > 1 ? 's' : ''}</span>${q.acc !== null ? `<span class="ai-acc ${q.acc >= 70 ? 'easy' : q.acc >= 40 ? 'mid' : 'hard'}" title="${q.seen} students answered">${q.acc}% got it right</span>` : ''}
    <span class="ai-q-a"><button class="ib" data-a="qEdit" data-id="${q.id}" aria-label="Edit question">${svg(I.edit)}</button><button class="ib dn" data-a="qDel" data-id="${q.id}" aria-label="Delete question">${svg(I.trash)}</button></span></div>
    <p>${esc(q.q)}</p><ul>${m(q.o, (o, k) => `<li class="${k === q.ans ? 'right' : ''}"><i>${String.fromCharCode(65 + k)}</i>${esc(o)}</li>`)}</ul>${q.ex ? `<small class="mu">Explanation: ${esc(q.ex)}</small>` : ''}</article>`)}</div>`;
}

function drawDetail() {
  const d = detail, box = $('#td-body'); if (!d || !box) return;
  const t = d.test;
  $('#td-head').innerHTML = `<div class="xa-drive-h"><h2>${esc(t.title)}</h2><span class="b ${t.st === 'Published' ? 'selected' : 'applied'}">${t.st}</span><span class="xa-chip">${esc(t.cat)}</span></div>
    <p class="mu">${t.nq} questions · ${t.marks} marks · ${t.dur} min · pass ${t.pass}%${t.neg ? ` · -${t.neg} per wrong` : ''} · ${t.att} finished${t.avg !== null ? ` · average ${t.avg}%` : ''}</p>`;
  $$tabs();
  box.innerHTML = detailBody();
}
function $$tabs() { document.querySelectorAll<HTMLElement>('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab)); }

export function renderTestDetail(id?: string) {
  tab = 'questions'; detail = null;
  queueMicrotask(async () => {
    try {
      detail = await api('GET', `/admin/tests/${id}`);
      if (!$('#td-body')) return;
      tests = tests.some(x => x.id == detail!.test.id) ? tests.map(x => x.id == detail!.test.id ? detail!.test : x) : [...tests, detail!.test];
      drawDetail();
    } catch (e: any) { if ($('#td-body')) $('#td-body').innerHTML = fail(e); }
  });
  return `<div class="xa-page"><a class="mu xa-back" href="#/tests">← All tests</a><div id="td-head" class="xa-panel ai-th">${loading(1)}</div>
  <div class="xa-bar"><div class="xa-seg" role="group" aria-label="View"><button class="on" data-a="tdTab" data-tab="questions" type="button">Questions</button><button data-a="tdTab" data-tab="results" type="button">Results</button></div>
    <span class="ai-grow"></span><button class="btn" data-a="qBulk">Bulk import</button><button class="btn fill" data-a="qNew">${svg(I.plus)}Add question</button><button class="btn" data-a="tdCsv">${svg(I.dl)}Export results</button></div>
  <div id="td-body">${loading(3)}</div></div>`;
}
A.tdTab = (d: any) => { tab = d.tab; drawDetail(); };
A.tdCsv = () => { if (!detail) return; download(`test-${detail.test.id}-results.csv`, [['Name', 'Email', 'Department', 'Score %', 'Marks', 'Total', 'Correct', 'Wrong', 'Skipped', 'Tab switches', 'Result'], ...detail.attempts.filter(a => a.done).map(a => [a.n, a.e, a.d, a.pc, a.sc, a.tt, a.ok, a.no, a.sk, a.tabs, a.passed ? 'Passed' : 'Not passed'])]); };

const qForm = (q?: Q) => {
  const opts = q ? q.o : ['', '', '', ''];
  return `<div class="fg2">${fld('Section', 'sec', q?.sec || 'Quantitative', 'text', 'maxlength="30" required list="sec-list"')}<datalist id="sec-list"><option>Quantitative</option><option>Logical</option><option>Verbal</option><option>Technical</option></datalist>${fld('Marks', 'm', q?.m ?? 1, 'number', 'min="0.5" max="10" step="0.5"')}</div>
  <label>Question<textarea name="q" rows="3" maxlength="1200" required>${esc(q?.q || '')}</textarea></label>
  <div class="fg2">${[0, 1, 2, 3, 4, 5].map(i => fld(`Option ${String.fromCharCode(65 + i)}${i < 2 ? '' : ' (optional)'}`, 'o' + i, opts[i] || '', 'text', `maxlength="300" ${i < 2 ? 'required' : ''}`)).join('')}</div>
  ${sel('Correct answer', 'ans', ['A', 'B', 'C', 'D', 'E', 'F'], String.fromCharCode(65 + (q?.ans || 0)))}
  <label>Explanation (shown after the test)<textarea name="ex" rows="2" maxlength="600">${esc(q?.ex || '')}</textarea></label>`;
};
const qBody = (v: any) => ({sec: v.sec, q: v.q, m: +v.m || 1, o: [0, 1, 2, 3, 4, 5].map(i => v['o' + i]).filter((x: string) => x && x.trim()), ans: String(v.ans).charCodeAt(0) - 65, ex: v.ex});

A.qNew = () => detail && modal('Add question', qForm(), async v => ok(await call('POST', `/admin/tests/${detail!.test.id}/questions`, qBody(v), 'Question added')), 'Add question');
A.qEdit = (d: any) => { const q = detail?.questions.find(x => x.id == d.id); if (q) modal('Edit question', qForm(q), async v => ok(await call('PUT', `/admin/questions/${d.id}`, qBody(v), 'Question updated')), 'Save changes'); };
A.qDel = (d: any) => ask('Delete this question?', () => call('DELETE', `/admin/questions/${d.id}`, undefined, 'Question deleted'));
A.qBulk = () => detail && modal('Bulk import questions', `<p class="mu">One question per line, separated by the | character:<br><code>Section | Question | Option A | Option B | Option C | Option D | Correct letter | Explanation (optional)</code></p>
  <textarea name="bulk" rows="9" required placeholder="Quantitative | What is 20% of 150? | 20 | 30 | 40 | 50 | B | 0.2 x 150 = 30&#10;Verbal | Opposite of hot? | Cold | Warm | A"></textarea>`,
  async v => { const r = await call('POST', `/admin/tests/${detail!.test.id}/questions`, {bulk: v.bulk}); if (r) toast(`${r.added} question${r.added == 1 ? '' : 's'} added${r.errors?.length ? `, ${r.errors.length} line(s) skipped: ${r.errors[0]}` : ''}`); return ok(r); }, 'Import');

/* ================================================================ ANALYTICS */
interface An { kpis: Record<string, number | null>; funnel: {stage: string; n: number; of_prev: number; of_first: number}[]; rejected: number; closed: number;
  depts: {d: string; students: number; placed: number; rate: number; apps: number; applied: number; avg_pkg: number; avg_pct: number}[]; companies: {id: number; n: string; apps: number; interviewed: number; offers: number; jobs: number; rate: number}[];
  trend: {m: string; apps: number; offers: number}[]; dist: {l: string; n: number}[]; skills: {skill: string; demand: number; supply: number}[]; at_risk: {id: number; n: string; d: string; p: number; why: string[]; advice: string; apps: number}[]; risk_total: number;
  engagement: {resume: number; never_applied: number; tested: number; avg_test: number | null; students: number}; insights: {t: string; x: string}[]; model: string; generated: number; }
let an: An | null = null;

function analyticsHtml(d: An) {
  const k = d.kpis, maxT = Math.max(1, ...d.trend.map(x => Math.max(x.apps, x.offers))), COL = ['#6d4aff', '#18b26b', '#f59e0b', '#2563eb'];
  let acc = 0;
  const stops = d.dist.map((x, i) => { const from = acc; acc += k.placed ? x.n / (k.placed as number) * 100 : 0; return `${COL[i]} ${from.toFixed(1)}% ${acc.toFixed(1)}%`; }).join(',');
  const eng = d.engagement;
  const attention = `<section class="xa-panel"><h3>Students who need attention <small class="mu">(${d.risk_total} with a low placement outlook)</small></h3>${d.at_risk.length ? `<div class="xa-tw"><table class="xa-t"><thead><tr><th>Student</th><th>Department</th><th>Outlook</th><th>Applications</th><th>Weakest areas</th><th>Suggested help</th><th></th></tr></thead><tbody>${m(d.at_risk, r => `<tr><td data-l="Student"><a href="#/student/${r.id}"><b>${esc(r.n)}</b></a></td><td data-l="Department">${esc(r.d)}</td><td data-l="Outlook"><span class="an-p ${r.p < 20 ? 'r' : 'o'}">${r.p}%</span></td><td data-l="Applications">${r.apps}</td><td data-l="Weakest areas">${esc(r.why.join(', ') || '-')}</td><td data-l="Suggested help">${esc(r.advice || '-')}</td><td><a class="btn sm" href="#/student/${r.id}">View</a></td></tr>`)}</tbody></table></div>` : '<p class="mu">Every unplaced student currently has a reasonable outlook.</p>'}
    <p class="mu an-sub">Outlook comes from a model that ${d.model === 'trained' ? 'learns from your own placement results' : 'uses a standard formula until enough students are placed'}. Treat it as a guide for who to help first.</p></section>`;
  return `<div class="xa-stats five">${stat(I.users, `${k.placed}/${k.students}`, 'Students placed', 'g')}${stat(I.trend, k.rate + '%', 'Placement rate', 'p')}${stat(I.star, k.avg_pkg ? k.avg_pkg + ' LPA' : '-', 'Average package', 'b')}${stat(I.build, k.recruiters as number, 'Recruiters hired', 'o')}${stat(I.clock, k.time_to_offer !== null ? k.time_to_offer + ' days' : '-', 'Median time to offer', 'p')}</div>
  <section class="xa-panel"><h3>${svg(I.bolt)} Insights</h3><div class="an-ins">${m(d.insights, i => `<div class="${i.t}">${svg(i.t === 'good' ? I.check : i.t === 'warn' ? I.alert : I.bolt)}<span>${esc(i.x)}</span></div>`)}</div></section>
  <div class="an-two"><section class="xa-panel"><h3>Hiring funnel</h3><div class="an-funnel">${m(d.funnel, f => `<div><span>${f.stage}</span><u><s style="width:${f.of_first}%"></s></u><b>${f.n}</b><em>${f.stage === 'Applied' ? '' : f.of_prev + '% of previous'}</em></div>`)}</div><p class="mu an-sub">Rejected: ${d.rejected} · Closed: ${d.closed}</p></section>
    <section class="xa-panel"><h3>Applications and offers (12 months)</h3><div class="an-trend">${m(d.trend, t => `<div><div class="bars"><u class="a" style="height:${Math.max(2, Math.round(t.apps / maxT * 100))}%" title="${t.apps} applications"></u><u class="o" style="height:${Math.max(2, Math.round(t.offers / maxT * 100))}%" title="${t.offers} offers"></u></div><span>${t.m}</span></div>`)}</div><div class="an-key"><span><i class="a"></i>Applications</span><span><i class="o"></i>Offers</span></div></section></div>
  <section class="xa-panel"><h3>Department performance</h3><div class="xa-tw"><table class="xa-t"><thead><tr><th>Department</th><th>Students</th><th>Applied</th><th>Placed</th><th>Placement rate</th><th>Avg marks</th><th>Avg package</th></tr></thead><tbody>${m(d.depts, x => `<tr><td data-l="Department"><b>${esc(x.d)}</b></td><td data-l="Students">${x.students}</td><td data-l="Applied">${x.applied}</td><td data-l="Placed">${x.placed}</td><td data-l="Placement rate"><div class="an-rate"><u><s style="width:${x.rate}%"></s></u><b>${x.rate}%</b></div></td><td data-l="Avg marks">${x.avg_pct}%</td><td data-l="Avg package">${x.avg_pkg ? x.avg_pkg + ' LPA' : '-'}</td></tr>`)}</tbody></table></div></section>
  ${attention}
  <div class="an-two"><section class="xa-panel"><h3>Top recruiters</h3>${d.companies.length ? `<div class="xa-tw"><table class="xa-t"><thead><tr><th>Company</th><th>Applications</th><th>Interviewed</th><th>Offers</th><th>Offer rate</th></tr></thead><tbody>${m(d.companies.slice(0, 6), c => `<tr><td data-l="Company"><b>${esc(c.n)}</b></td><td data-l="Applications">${c.apps}</td><td data-l="Interviewed">${c.interviewed}</td><td data-l="Offers">${c.offers}</td><td data-l="Offer rate">${c.rate}%</td></tr>`)}</tbody></table></div>` : '<p class="mu">No applications yet.</p>'}</section>
    <section class="xa-panel"><h3>Package distribution</h3>${k.placed ? `<div class="st-donut an-donut"><div class="ring" style="background:conic-gradient(${stops})"><div><b>${k.placed}</b><small>placed</small></div></div><ul>${m(d.dist, (x, i) => `<li><i style="background:${COL[i]}"></i><span>${esc(x.l)}</span><b>${x.n}</b></li>`)}</ul></div>` : '<p class="mu">No placements yet.</p>'}</section></div>
  <div class="an-two"><section class="xa-panel"><h3>Skills: demand vs supply</h3><p class="mu">Jobs that ask for a skill, against students who have it.</p><div class="an-skills">${m(d.skills, s => `<div><span>${esc(s.skill)}</span><i><u class="d" style="width:${Math.min(100, s.demand / Math.max(1, d.skills[0].demand) * 100)}%"></u></i><i><u class="s ${s.supply < 40 ? 'low' : ''}" style="width:${s.supply}%"></u></i><em>${s.demand} jobs · ${s.supply}% students</em></div>`)}</div></section>
    <section class="xa-panel"><h3>Engagement</h3><div class="an-eng"><div><b>${eng.students ? Math.round(eng.resume / eng.students * 100) : 0}%</b><small>have a resume</small></div><div><b>${eng.students ? Math.round((eng.students - eng.never_applied) / eng.students * 100) : 0}%</b><small>have applied to a job</small></div><div><b>${eng.students ? Math.round(eng.tested / eng.students * 100) : 0}%</b><small>took an aptitude test</small></div><div><b>${eng.avg_test === null ? '-' : eng.avg_test + '%'}</b><small>average test score</small></div></div></section></div>
  `;
}

export function renderAnalytics() {
  queueMicrotask(async () => {
    try { an = await api('GET', '/admin/analytics'); if ($('#an-body')) $('#an-body').innerHTML = analyticsHtml(an!); }
    catch (e) { if ($('#an-body')) $('#an-body').innerHTML = fail(e); }
  });
  return `<div class="xa-page">${head('Analytics', 'Explore placement trends, funnel drop-offs, skill gaps and student support needs to decide where to act', `<button class="btn" data-a="anCsv">${svg(I.dl)}Export insights</button>`)}<div id="an-body" class="xa-page">${loading(4)}</div></div>`;
}
A.anCsv = () => {
  if (!an) return;
  download('placement-analytics.csv', [['Department', 'Students', 'Applied', 'Placed', 'Placement rate %', 'Avg marks %', 'Avg package LPA'], ...an.depts.map(d => [d.d, d.students, d.applied, d.placed, d.rate, d.avg_pct, d.avg_pkg]),
    [], ['Funnel stage', 'Applications', '% of previous'], ...an.funnel.map(f => [f.stage, f.n, f.of_prev]), [], ['Student at risk', 'Department', 'Outlook %', 'Applications'], ...an.at_risk.map(r => [r.n, r.d, r.p, r.apps])]);
};

/* ================================================================ RECRUITERS + JOB APPROVALS */
interface Rec { id: number; n: string; e: string; p: string; ds: string; c: number; cn: string; st: string; at: number; jobs: number; }
const recs = () => ((db as any).rec || []) as Rec[];

function recCard(r: Rec) {
  const company = db.cos.find(c => c.id == r.c);
  return `<article class="ai-rec"><div class="xa-who">${avatar({id: r.id, n: r.n, photo: ''} as any)}<div><b>${esc(r.n)}</b><span>${esc(r.ds || 'Recruiter')} · ${esc(r.e)}</span></div></div>
    <div class="ai-rec-c">${svg(I.build)}<span>${company ? `<b>${esc(company.n)}</b>` : `<b>${esc(r.cn)}</b> <em>(new company)</em>`}<small>${esc(r.p || '')}${r.jobs ? ` · ${r.jobs} job${r.jobs > 1 ? 's' : ''} posted` : ''} · requested ${ago(r.at)}</small></span></div>
    <div class="xa-acts">${r.st === 'Pending' ? `<button class="btn sm fill" data-a="rcSet" data-id="${r.id}" data-st="Approved">Approve</button><button class="btn sm dn" data-a="rcSet" data-id="${r.id}" data-st="Rejected">Reject</button>`
      : r.st === 'Approved' ? `<span class="b selected">Approved</span><button class="btn sm" data-a="rcSet" data-id="${r.id}" data-st="Disabled">Disable</button>`
        : `<span class="b ${r.st === 'Rejected' ? 'rejected' : 'closed'}">${r.st}</span><button class="btn sm" data-a="rcSet" data-id="${r.id}" data-st="Approved">Approve</button>`}<button class="btn sm" data-a="rcCo" data-id="${r.id}">Change company</button><button class="ib dn" data-a="rcDel" data-id="${r.id}" aria-label="Remove recruiter">${svg(I.trash)}</button></div></article>`;
}

export function renderRecruiters() {
  const all = recs(), pending = all.filter(r => r.st === 'Pending'), jobs = (db.jobs as any[]).filter(j => !j.ap);
  return `<div class="xa-page">${head('Recruiters', 'Approve company accounts and the jobs they post. Recruiters log in at /recruiter-portal/')}
  <div class="xa-stats">${stat(I.users, all.length, 'Recruiters', 'p')}${stat(I.clock, pending.length, 'Waiting for approval', 'o')}${stat(I.check, all.filter(r => r.st === 'Approved').length, 'Active', 'g')}${stat(I.doc, jobs.length, 'Jobs to review', 'b')}</div>
  ${jobs.length ? `<section class="xa-panel"><h3>Jobs waiting for approval</h3><div class="ai-pj">${m(jobs, j => `<div><div><b>${esc(j.t)}</b><span>${esc(co(j.c)?.n || '')} · ${esc(j.l)} · ${esc(j.pk)} · last date ${fd(j.dl)}</span><small>Posted by ${esc(j.pb || 'a recruiter')} · skills: ${esc(j.sk.join(', '))}</small></div><div class="xa-acts"><button class="btn sm fill" data-a="jbOk" data-id="${j.id}">Approve and notify students</button><button class="btn sm dn" data-a="jbNo" data-id="${j.id}">Reject</button></div></div>`)}</div></section>` : ''}
  <section class="xa-panel"><h3>Recruiter accounts</h3>${all.length ? `<div class="ai-recs">${m([...pending, ...all.filter(r => r.st !== 'Pending')], recCard)}</div>` : empty('No recruiters yet', 'Companies can request access from the recruiter portal registration page.', I.users)}</section></div>`;
}
A.rcSet = (d: any) => {
  const r = recs().find(x => x.id == d.id); if (!r) return;
  const go = () => call('PUT', `/admin/recruiters/${d.id}`, {st: d.st}, `${r.n} ${d.st.toLowerCase()}`);
  if (d.st === 'Rejected' || d.st === 'Disabled') ask(`${d.st === 'Rejected' ? 'Reject' : 'Disable'} ${r.n}?`, go); else go();
};
A.rcCo = (d: any) => {
  const r = recs().find(x => x.id == d.id); if (!r) return;
  modal('Link to a company', `<p class="mu">${esc(r.n)} typed "${esc(r.cn)}". Choose the company they should manage.</p><label>Company<select name="c" required>${m(db.cos, c => `<option value="${c.id}" ${r.c == c.id ? 'selected' : ''}>${esc(c.n)}</option>`)}</select></label>`,
    async v => ok(await call('PUT', `/admin/recruiters/${d.id}`, {st: r.st, c: +v.c}, 'Company linked')), 'Save');
};
A.rcDel = (d: any) => ask('Remove this recruiter account permanently?', () => call('DELETE', `/admin/recruiters/${d.id}`, undefined, 'Recruiter removed'));
A.jbOk = async (d: any) => { const r = await call('POST', `/admin/jobs/${d.id}/approve`, {}); if (r) toast(`Job approved. ${r.notified} eligible student${r.notified == 1 ? '' : 's'} notified.`); };
A.jbNo = (d: any) => ask('Reject and remove this job? The recruiter is emailed.', () => call('POST', `/admin/jobs/${d.id}/approve`, {reject: true}, 'Job rejected'));

export const pendingJobsBanner = () => {
  const n = (db.jobs as any[]).filter(j => !j.ap).length, p = recs().filter(r => r.st === 'Pending').length;
  return n || p ? `<a class="ai-banner" href="#/recruiters">${svg(I.alert)}<span><b>${n ? `${n} job${n > 1 ? 's' : ''} waiting for approval` : ''}${n && p ? ' and ' : ''}${p ? `${p} recruiter request${p > 1 ? 's' : ''}` : ''}.</b> Review them in Recruiters.</span></a>` : '';
};

/* ================================================================ MESSAGE CENTRE */
interface Log { id: number; ch: string; pv: string; to: string; sj: string; b: string; st: string; er: string; at: number; sn: string; broadcast: boolean; }
interface Inquiry { id: number; name: string; email: string; message: string; at: number; read: boolean; student: number | null; }
interface Msgs { items: Log[]; stats: Record<string, {sent: number; failed: number}>; channels: {email: string; sms: string}; optin: {email: number; sms: number; total: number}; inquiries: Inquiry[]; unread_inquiries: number; }
let msgs: Msgs | null = null;

function logRows() {
  const q = (FV.q || '').toLowerCase().trim(), ch = FV.ch || '', st = FV.ms || '';
  const list = (msgs?.items || []).filter(x => (!ch || x.ch === ch) && (!st || x.st === st) && (!q || `${x.to} ${x.sn} ${x.b} ${x.sj}`.toLowerCase().includes(q)));
  const page = pgr(list, 10);
  return list.length ? `<div class="xa-tw mc-log-table"><table class="xa-t"><thead><tr><th>When</th><th>Channel</th><th>To</th><th>Message</th><th>Status</th></tr></thead><tbody>${m(page.rows, x => `<tr><td data-l="When">${when(x.at)}</td><td data-l="Channel"><span class="xa-chip">${x.ch === 'email' ? 'Email' : 'SMS'}</span><small class="mu mc-provider">${esc(x.pv || 'log')}</small></td><td data-l="To"><div class="mc-recipient" title="${x.broadcast ? 'Announcement' : esc(x.sn || x.to)}">${x.broadcast ? '<b>Announcement</b><small>Bulk message</small>' : x.sn ? `<b>${esc(x.sn)}</b><small>${esc(x.to)}</small>` : `<b>${esc(x.to)}</b>`}</div></td><td data-l="Message"><div class="mc-message">${x.sj ? `<b>${esc(x.sj)}</b>` : ''}<span>${esc(x.b.slice(0, 140))}</span></div></td><td data-l="Status"><span class="b ${x.st === 'sent' ? 'selected' : 'rejected'}" title="${esc(x.er)}">${x.st === 'sent' ? 'Sent' : 'Failed'}</span>${x.er ? `<small class="mu mc-error">${esc(x.er.slice(0, 80))}</small>` : ''}</td></tr>`)}</tbody></table></div>${page.bar}`
    : empty('No messages yet', 'Emails and SMS sent by the system will be listed here.', I.mail);
}

function inquiryRows() {
  const q = String(FV.mcq || '').toLowerCase().trim(), onlyUnread = !!FV.mcUnread;
  const list = (msgs?.inquiries || []).filter(x =>
    (!onlyUnread || !x.read) && (!q || `${x.name} ${x.email} ${x.message}`.toLowerCase().includes(q)));
  if (!list.length) return `<div class="xa-empty"><b>${q || onlyUnread ? 'No matching student messages' : 'No student messages yet'}</b><p>${q || onlyUnread ? 'Try another search or show all messages.' : 'Messages sent from Help &amp; FAQ will appear here.'}</p></div>`;
  const size = 10, pages = Math.max(1, Math.ceil(list.length / size));
  const page = Math.min(Math.max(1, Number(FV.mcp) || 1), pages);
  FV.mcp = page;
  const rows = list.slice((page - 1) * size, page * size);
  const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  return `<div class="mc-inquiries">${m(rows, x => `<article class="mc-message-row ${x.read ? '' : 'unread'}">
    <span class="mc-message-avatar" aria-hidden="true">${esc(initials(x.name))}</span>
    <div class="mc-message-identity"><b>${esc(x.name)}</b><small>${esc(x.email)}</small></div>
    <p class="mc-message-preview" title="${esc(x.message)}">${esc(x.message)}</p>
    <div class="mc-message-meta"><time>${new Date(x.at).toLocaleString('en-IN', {day:'numeric', month:'short', hour:'numeric', minute:'2-digit'})}</time><span class="b ${x.read ? 'applied' : 'rejected'}">${x.read ? 'Read' : 'New'}</span></div>
    <div class="mc-message-actions"><button class="btn sm" data-a="mcView" data-id="${x.id}">View</button>${x.student ? `<a class="ib" href="#/student/${x.student}" aria-label="View student profile">${svg(I.users)}</a>` : ''}</div>
  </article>`)}</div><footer class="mc-inbox-footer"><span>Showing ${(page - 1) * size + 1}–${Math.min(page * size, list.length)} of ${list.length} messages</span><nav aria-label="Student message pages"><button class="ib" data-a="mcPage" data-page="${Math.max(1, page - 1)}" aria-label="Previous page" ${page === 1 ? 'disabled' : ''}>‹</button>${Array.from({length: pages}, (_, i) => i + 1).map(n => `<button class="mc-page-number ${n === page ? 'on' : ''}" data-a="mcPage" data-page="${n}" aria-current="${n === page ? 'page' : 'false'}">${n}</button>`).join('')}<button class="ib" data-a="mcPage" data-page="${Math.min(pages, page + 1)}" aria-label="Next page" ${page === pages ? 'disabled' : ''}>›</button></nav></footer>`;
}

function refreshInquiryRows() {
  const box = $('#mc-inquiry-results');
  if (box) box.innerHTML = inquiryRows();
}

document.addEventListener('input', event => {
  const input = event.target as HTMLInputElement;
  if (!input.matches('[data-inquiry-search]')) return;
  FV.mcq = input.value;
  FV.mcp = 1;
  refreshInquiryRows();
});

export function renderMessages() {
  ui.LF = logRows;
  queueMicrotask(async () => {
    try {
      msgs = await api('GET', '/admin/messages');
      if (!$('#mc-body')) return;
      const s = msgs!.stats, c = msgs!.channels, o = msgs!.optin;
      const card = (k: 'email' | 'sms') => {
        const live = k === 'email' ? c.email === 'smtp' : c.sms === 'twilio';
        return `<section class="xa-panel ai-ch"><div class="ai-ch-h"><i>${svg(k === 'email' ? I.mail : I.phone)}</i><div><h3>${k === 'email' ? 'Email' : 'SMS'}</h3><span class="b ${live ? 'selected' : 'applied'}">${live ? (k === 'email' ? 'SMTP connected' : 'Twilio connected') : 'Log only (not connected)'}</span></div></div>
          <div class="ai-ch-s"><div><b>${s[k].sent}</b><small>sent in 7 days</small></div><div><b class="${s[k].failed ? 'bad' : ''}">${s[k].failed}</b><small>failed</small></div><div><b>${o[k]}/${o.total}</b><small>students opted in</small></div></div>
          ${live ? '' : `<p class="mu ai-hint">${k === 'email' ? 'Emails are printed in the server terminal. Add EMAIL_HOST and the other EMAIL_ settings to your .env to send real emails.' : 'Messages are only recorded. Add your Twilio details (SMS_PROVIDER=twilio) to your .env to send real SMS.'}</p>`}
          <button class="btn sm" data-a="mcTest" data-ch="${k}">Send a test ${k === 'email' ? 'email' : 'SMS'}</button></section>`;
      };
      $('#mc-body').innerHTML = `<div class="an-two">${card('email')}${card('sms')}</div>
        <section class="xa-panel mc-inbox"><div class="mc-inbox-head"><div><h3>Student messages</h3><p class="mu">View and manage messages from students</p></div><span id="mc-unread-count" class="b ${msgs!.unread_inquiries ? 'rejected' : 'selected'}">${msgs!.unread_inquiries ? `${msgs!.unread_inquiries} unread` : 'All read'}</span></div>
        <div class="mc-inbox-toolbar"><label class="mc-inbox-search">${svg('<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>')}<input type="search" data-inquiry-search value="${esc(FV.mcq || '')}" placeholder="Search by name, email or message..." aria-label="Search student messages"></label><div class="mc-inbox-actions"><div class="mc-inbox-filter" role="group" aria-label="Filter student messages"><button class="${FV.mcUnread ? '' : 'on'}" data-a="mcFilter" data-unread="false">All</button><button class="${FV.mcUnread ? 'on' : ''}" data-a="mcFilter" data-unread="true">Unread</button></div><button class="btn sm" data-a="mcRefresh">${svg(I.clock)}Refresh</button></div></div>
        <div id="mc-inquiry-results">${inquiryRows()}</div></section>
        <section class="xa-panel"><h3>${svg(I.send)} Send an announcement</h3><p class="mu">Creates an in-app notification for each student and also sends it by email (and SMS if marked urgent) to those who opted in.</p>
        <form data-f="broadcast" class="ai-bc"><label>Message<textarea name="text" rows="3" maxlength="280" required placeholder="Placement orientation tomorrow at 10 AM in Seminar Hall A. Please carry your ID card."></textarea></label>
        <fieldset class="xa-deps"><legend>Send to departments <small>(none selected = everyone)</small></legend>${m(DEPTS, (x: string) => `<label class="xa-ck"><input type="checkbox" name="dep" value="${esc(x)}"><span>${esc(x)}</span></label>`)}</fieldset>
        <label class="xa-ck ai-urgent"><input type="checkbox" name="urgent"><span>Urgent: also send as SMS</span></label><button class="btn fill" type="submit">${svg(I.send)}Send announcement</button></form></section>
        <section class="xa-panel"><h3>Delivery log</h3><div class="xa-bar mc-log-filters">${search('Search by student, email, phone or text')}<div class="xa-seg" role="group" aria-label="Channel"><button class="fl on" data-n="ch" data-v="" type="button">All</button><button class="fl" data-n="ch" data-v="email" type="button">Email</button><button class="fl" data-n="ch" data-v="sms" type="button">SMS</button></div>
          <select class="fl mc-status-filter" name="ms" aria-label="Status"><option value="">Any status</option><option value="sent">Sent</option><option value="failed">Failed</option></select></div><div id="lst">${logRows()}</div></section>`;
    } catch (e) { if ($('#mc-body')) $('#mc-body').innerHTML = fail(e); }
  });
  return `<div class="xa-page">${head('Message Centre', 'Email and SMS alerts, announcements and the delivery log')}<div id="mc-body" class="xa-page">${loading(3)}</div></div>`;
}
A.mcTest = (d: any) => modal(`Send a test ${d.ch === 'email' ? 'email' : 'SMS'}`, `<p class="mu">Checks that your ${d.ch === 'email' ? 'email' : 'SMS'} settings work.</p>${fld(d.ch === 'email' ? 'Send to this email' : 'Send to this mobile number', 'to', d.ch === 'email' ? ((db as any).admin?.e || '') : '', d.ch === 'email' ? 'email' : 'tel', 'required')}`,
  async v => { const r = await api('POST', '/admin/messages/test', {channel: d.ch, to: v.to}).catch((e: any) => { toast(e.error || 'Could not send'); return null; }); if (!r) return false;
    toast(r.ok ? 'Test message sent. Check the log below.' : `Sending failed: ${r.message?.er || 'see the delivery log'}`); (await api('GET', '/admin/messages').then(x => { msgs = x; })); renderLogRefresh(); }, 'Send test');
A.mcRead = (d: any) => call('POST', `/admin/messages/${d.id}/read`, undefined, 'Message marked as read');
A.mcPage = (d: any) => { FV.mcp = Number(d.page) || 1; refreshInquiryRows(); };
A.mcFilter = (d: any) => {
  FV.mcUnread = d.unread === 'true';
  FV.mcp = 1;
  document.querySelectorAll<HTMLElement>('.mc-inbox-filter button').forEach(button => button.classList.toggle('on', (button.dataset.unread === 'true') === FV.mcUnread));
  refreshInquiryRows();
};
A.mcView = async (d: any) => {
  const item = msgs?.inquiries.find(x => x.id === Number(d.id));
  if (!item) return;
  modal(`Message from ${esc(item.name)}`, `<p class="mu">${esc(item.email)} · ${new Date(item.at).toLocaleString('en-IN', {day:'numeric', month:'short', year:'numeric', hour:'numeric', minute:'2-digit'})}</p><div class="mc-message-full">${esc(item.message)}</div>`, async () => {}, 'Close', 'mc-view-only');
  if (item.read) return;
  try {
    await api('POST', `/admin/messages/${item.id}/read`);
    item.read = true;
    if (msgs) msgs.unread_inquiries = Math.max(0, msgs.unread_inquiries - 1);
    const badge = $('#mc-unread-count');
    if (badge && msgs) {
      badge.className = `b ${msgs.unread_inquiries ? 'rejected' : 'selected'}`;
      badge.textContent = msgs.unread_inquiries ? `${msgs.unread_inquiries} unread` : 'All read';
    }
    refreshInquiryRows();
  } catch (e: any) { toast(e?.error || 'Could not mark message as read'); }
};
A.mcRefresh = async () => {
  try {
    const refreshed = await api('GET', '/admin/messages') as Msgs;
    msgs = refreshed;
    const badge = $('#mc-unread-count');
    if (badge) {
      badge.className = `b ${refreshed.unread_inquiries ? 'rejected' : 'selected'}`;
      badge.textContent = refreshed.unread_inquiries ? `${refreshed.unread_inquiries} unread` : 'All read';
    }
    refreshInquiryRows();
    toast('Student messages refreshed');
  } catch (e: any) { toast(e?.error || 'Could not refresh student messages'); }
};
const renderLogRefresh = () => { const box = $('#lst'); if (box) box.innerHTML = logRows(); };
F.broadcast = async (v: any, f: HTMLFormElement) => {
  const deps = [...f.querySelectorAll<HTMLInputElement>('input[name=dep]:checked')].map(x => x.value);
  const r = await call('POST', '/admin/broadcast', {text: v.text, departments: deps, urgent: !!(f.querySelector('[name=urgent]') as HTMLInputElement).checked});
  if (r) toast(`Announcement sent to ${r.sent} student${r.sent == 1 ? '' : 's'}`);
};
void dayLabel;
