/* My Offers: selected applications, the offer letter (when added), and accept / decline. */
import {esc, db, call, co, job, fd, ask, A, head} from './core';
import {downloadAuth} from './files';
import {logo} from './extras';

const svg = (p: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const AWARD = '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>';

export function renderOffers() {
  const apps = (db.apps as any[]).filter(a => a.st === 'Selected');
  const body = apps.length ? apps.map(a => {
    const j = job(a.j), c = co(j.c), of = a.of as null | {name: string; jn: string; nt: string; at: number; by: string; rs: string; rt: number};
    return `<article class="of-card ${of?.rs === 'Accepted' ? 'ok' : of?.rs === 'Declined' ? 'no' : ''}"><div class="of-head">${logo(c, 'xp-logo lg')}<div><h3>${esc(j.t)}</h3><p>${esc(c?.n || '')} \u00b7 ${esc(j.l)} \u00b7 ${esc(j.pk)}</p></div>${of?.rs ? `<span class="b ${of.rs === 'Accepted' ? 'selected' : 'rejected'}">You ${of.rs.toLowerCase()}</span>` : of ? '<span class="b applied">Action needed</span>' : '<span class="b inactive">Letter pending</span>'}</div>
      ${of ? `<div class="of-body"><div class="of-file">${svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h5"/>')}<span><b>${esc(of.name)}</b><small>Added by ${esc(of.by)} on ${fd(new Date(of.at).toISOString().slice(0, 10))}</small></span><button class="btn sm fill" data-a="ofGet" data-id="${a.id}">Download</button></div>
        ${of.jn ? `<p class="of-line"><b>Joining date:</b> ${fd(of.jn)}</p>` : ''}${of.nt ? `<p class="of-line"><b>Note from the company:</b> ${esc(of.nt)}</p>` : ''}
        ${of.rs ? `<p class="of-done">You ${of.rs.toLowerCase()} this offer on ${fd(new Date(of.rt).toISOString().slice(0, 10))}.</p>` : `<div class="of-acts"><button class="btn fill" data-a="ofResp" data-id="${a.id}" data-r="Accepted">Accept offer</button><button class="btn dn" data-a="ofResp" data-id="${a.id}" data-r="Declined">Decline offer</button></div><small class="mu">Read the letter first. Your answer cannot be changed later.</small>`}</div>`
        : '<p class="mu of-wait">Congratulations! The company or the placement cell will upload your offer letter here. You will get a notification.</p>'}
      <a class="of-link" href="#/track/${a.id}">View application timeline</a></article>`;
  }).join('') : `<div class="xp-empty">${svg(AWARD)}<b>No offers yet</b><p>When you are selected, your offer letter will appear here.</p><a class="btn fill sm" href="#/matches">Find jobs to apply to</a></div>`;
  return `<div class="xp-page">${head('My Offers', 'Your offer letters, joining details and your response')}${body}</div>`;
}

A.ofGet = (d: any) => { const a = (db.apps as any[]).find(x => x.id == d.id); downloadAuth(`/student/offers/${d.id}/file`, a?.of?.name || 'offer-letter.pdf'); };
A.ofResp = (d: any) => ask(d.r === 'Accepted' ? 'Accept this offer? You cannot change your answer later.' : 'Decline this offer? You cannot change your answer later.',
  () => call('POST', `/student/offers/${d.id}/respond`, {response: d.r}, d.r === 'Accepted' ? 'Offer accepted. Congratulations!' : 'Offer declined'));
