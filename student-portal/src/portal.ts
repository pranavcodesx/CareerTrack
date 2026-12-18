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
const password = $('input[name="password"]', form) as HTMLInputElement;
const passwordToggle = $('.password-toggle', form) as HTMLButtonElement;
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
const HERO = {
  student: {
    kicker: 'STUDENT PORTAL',
    title: 'Your career,<br><span>moving forward.</span>',
    copy: 'Find opportunities, track your applications and prepare for the role you want — all in one place.',
    points: [
      ['✓', 'Discover relevant roles', 'Explore matches built around your profile'],
      ['✓', 'Manage every application', 'Stay current from apply to interview'],
      ['✓', 'Prepare with purpose', 'Build skills and practise with CareerBot'],
    ],
    artKicker: 'YOUR CAREER JOURNEY',
    status: 'PLAN · PREPARE · GROW',
    steps: ['Discover', 'Prepare', 'Apply'],
    artCopy: 'A simple path from search to opportunity.',
  },
  admin: {
    kicker: 'ADMIN PORTAL',
    title: 'A clearer view of<br><span>campus placements.</span>',
    copy: 'Coordinate students, employers and placement activity from one reliable workspace.',
    points: [
      ['✓', 'Manage the full cycle', 'Keep students, jobs and employers connected'],
      ['✓', 'Coordinate each stage', 'Review applications and campus activity'],
      ['✓', 'Make informed decisions', 'Use clear reports to guide your team'],
    ],
    artKicker: 'PLACEMENT MANAGEMENT',
    status: 'CONNECTED WORKFLOW',
    steps: ['Connect', 'Coordinate', 'Measure'],
    artCopy: 'Keep people, processes and outcomes in view.',
  },
  recruiter: {
    kicker: 'RECRUITER PORTAL',
    title: 'Find the right talent.<br><span>Make hiring simpler.</span>',
    copy: 'Discover campus candidates, manage interviews and stay aligned with placement teams.',
    points: [
      ['✓', 'Review qualified candidates', 'See applicants and their strengths'],
      ['✓', 'Keep hiring on schedule', 'Shortlist and organise interviews'],
      ['✓', 'Work closely with campus', 'Coordinate roles and approvals'],
    ],
    artKicker: 'HIRING WORKFLOW',
    status: 'CAMPUS HIRING',
    steps: ['Discover', 'Interview', 'Hire'],
    artCopy: 'A focused process from first review to decision.',
  },
} as const;

function updateRole(nextRole: string) {
  role = nextRole;
  document.body.dataset.role = role;
  const hero = HERO[role as keyof typeof HERO];
  $('#hero-kicker')!.textContent = hero.kicker;
  $('#welcome')!.innerHTML = hero.title;
  $('#hero-copy')!.textContent = hero.copy;
  $('#hero-points')!.innerHTML = hero.points.map(point =>
    `<div><span class="point-icon">${point[0]}</span><span><b>${point[1]}</b><small>${point[2]}</small></span></div>`).join('');
  $('#art-kicker')!.textContent = hero.artKicker;
  $('.art-status span')!.textContent = hero.status;
  $('#art-step-one')!.textContent = hero.steps[0];
  $('#art-step-two')!.textContent = hero.steps[1];
  $('#art-step-three')!.textContent = hero.steps[2];
  $('#art-copy')!.textContent = hero.artCopy;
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

passwordToggle.addEventListener('click', () => {
  const visible = password.type === 'password';
  password.type = visible ? 'text' : 'password';
  passwordToggle.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  passwordToggle.setAttribute('aria-pressed', String(visible));
});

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
