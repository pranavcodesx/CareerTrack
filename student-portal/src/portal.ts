const ROLE_PATHS: Record<string, string> = {
  student: '/app.html#/dashboard',
  admin: '/admin-panel/app.html#/dashboard',
  recruiter: '/recruiter-portal/app.html#/dashboard',
};

const $ = <T extends HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector);
const params = new URLSearchParams(location.search);
let role = params.get('role') || 'student';
if (!(role in ROLE_PATHS)) role = 'student';

const form = $('#login-form') as HTMLFormElement;
const message = $('#message') as HTMLParagraphElement;
const submit = $('.submit', form) as HTMLButtonElement;
const loginPath: Record<string, string> = {
  student: '/login.html',
  admin: '/admin-panel/login.html',
  recruiter: '/recruiter-portal/login.html',
};
const signup = $('#signup-link') as HTMLAnchorElement;
const signupCopy = $('#signup-copy') as HTMLSpanElement;
const moreOptions = $('#more-options') as HTMLAnchorElement;
const next = params.get('next') || '';
const studentNext = /^app\.html#\/[a-zA-Z0-9/_-]*$/.test(next) ? next : '';
const api = (window as Window & {CT_API?: string}).CT_API || '/api';

function updateRole(nextRole: string) {
  role = nextRole;
  document.querySelectorAll<HTMLButtonElement>('[data-role]').forEach(button => {
    const selected = button.dataset.role === role;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  if (role === 'student') {
    signupCopy.hidden = false;
    signup.href = '/register.html';
    signup.textContent = 'Create a student account';
    signupCopy.firstChild!.textContent = 'New to CareerTrack? ';
  } else if (role === 'recruiter') {
    signupCopy.hidden = false;
    signup.href = '/recruiter-portal/register.html';
    signup.textContent = 'Request recruiter access';
    signupCopy.firstChild!.textContent = 'Company recruiter? ';
  } else {
    signupCopy.hidden = true;
  }
  moreOptions.href = loginPath[role];
  params.set('role', role);
  history.replaceState(null, '', `${location.pathname}?${params.toString()}`);
  message.hidden = true;
}

document.querySelectorAll<HTMLButtonElement>('[data-role]').forEach(button => {
  button.addEventListener('click', () => updateRole(button.dataset.role || 'student'));
});

updateRole(role);
$('#year')!.textContent = String(new Date().getFullYear());

form.addEventListener('submit', async event => {
  event.preventDefault();
  message.hidden = true;
  const data = new FormData(form);
  const email = String(data.get('email') || '').trim().toLowerCase();
  const password = String(data.get('password') || '');
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    message.textContent = 'Enter a valid email address.';
    message.hidden = false;
    return;
  }
  if (!password) {
    message.textContent = 'Enter your password.';
    message.hidden = false;
    return;
  }

  submit.disabled = true;
  submit.querySelector('span')!.textContent = 'Signing in…';
  try {
    const response = await fetch(`${api}/auth/login`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email, password, role}),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (result.verify) {
        message.textContent = `${result.error || 'Please verify your email first.'} `;
        const link = document.createElement('a');
        link.href = loginPath[role];
        link.textContent = 'Continue to verification';
        message.append(link);
      } else {
        message.textContent = result.error || 'Could not sign in. Check your details and try again.';
      }
      message.hidden = false;
      return;
    }

    const tokenKey = `ct_${role}tok`;
    sessionStorage.setItem(tokenKey, JSON.stringify(result.token));
    localStorage.removeItem(tokenKey);
    const destination = role === 'student' && result.onboarded && studentNext
      ? `/${studentNext}`
      : role === 'student' && !result.onboarded
        ? '/onboarding.html#/2'
        : ROLE_PATHS[role];
    location.assign(destination);
  } catch {
    message.textContent = 'Cannot reach CareerTrack. Check your connection and try again.';
    message.hidden = false;
  } finally {
    submit.disabled = false;
    submit.querySelector('span')!.textContent = 'Sign in';
  }
});
