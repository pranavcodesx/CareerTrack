/* Download a private file (for example an offer letter). The browser cannot send the login token with a plain link,
   so the file is fetched with the token and then saved from memory. */
import {S, ROLE, API, toast} from './core';

export async function downloadAuth(path: string, fallbackName: string) {
  try {
    const res = await fetch(API + path, {headers: {Authorization: 'Bearer ' + S.get(ROLE + 'tok', '')}});
    if (!res.ok) {
      let msg = 'Could not download the file.';
      try { msg = (await res.json()).error || msg; } catch { /* not JSON */ }
      return toast(msg);
    }
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fallbackName || 'offer-letter.pdf';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch { toast('Could not download the file. Check your internet connection.'); }
}
