/* Attach, replace or remove an offer letter (admin and recruiter portals share this file). */
import {esc, db, call, ok, ask, toast, fd, ROLE, A, modal, fld} from './core';
import {downloadAuth} from './files';

const base = () => ROLE === 'admin' ? '/admin' : '/recruiter';

A.ofOpen = (d: any) => {
  const a = (db.apps as any[]).find(x => x.id == d.id); if (!a) return;
  const cur = a.of as null | {name: string; jn: string; nt: string; at: number; by: string; rs: string; rt: number};
  const locked = !!cur?.rs;
  const info = cur ? `<div class="of-cur"><b>${esc(cur.name)}</b><small>Added by ${esc(cur.by)} on ${fd(new Date(cur.at).toISOString().slice(0, 10))}${cur.jn ? ` · joining ${fd(cur.jn)}` : ''}</small>
    ${cur.rs ? `<span class="b ${cur.rs === 'Accepted' ? 'selected' : 'rejected'}">Student ${cur.rs.toLowerCase()} the offer</span>` : '<span class="b applied">Waiting for the student</span>'}
    <div class="of-acts"><button type="button" class="btn sm" data-a="ofView" data-id="${a.id}">View letter</button>${locked ? '' : `<button type="button" class="btn sm dn" data-a="ofDel" data-id="${a.id}">Remove</button>`}</div></div>` : '<p class="mu">No offer letter yet. Upload a PDF (up to 5 MB). The student is notified and can accept or decline.</p>';
  modal('Offer letter', info + (locked ? '<p class="mu">The student has answered, so the letter can no longer be changed.</p>' : `<div class="fg2">${fld(cur ? 'Replace with a new PDF' : 'Offer letter (PDF)', 'file', '', 'file', 'accept="application/pdf,.pdf"')}${fld('Joining date (optional)', 'joining', cur?.jn || '', 'date')}</div>${fld('Note for the student (optional)', 'note', cur?.nt || '', 'text', 'maxlength="500" placeholder="Report to the Pune office on the joining date"')}`),
    async v => {
      if (locked) return;
      if (!(v.file instanceof File) || !v.file.name) { toast('Choose the PDF offer letter first.'); return false; }
      const f = new FormData(); f.append('file', v.file); f.append('joining', v.joining || ''); f.append('note', v.note || '');
      return ok(await call('POST', `${base()}/applications/${d.id}/offer`, f, 'Offer letter uploaded. The student has been notified.'));
    }, locked ? 'Close' : cur ? 'Replace letter' : 'Upload letter');
};
A.ofView = (d: any) => { const a = (db.apps as any[]).find(x => x.id == d.id); downloadAuth(`${base()}/offers/${d.id}/file`, a?.of?.name || 'offer-letter.pdf'); };
A.ofDel = (d: any) => ask('Remove this offer letter? The student will no longer see it.', () => call('DELETE', `${base()}/applications/${d.id}/offer`, undefined, 'Offer letter removed'));
