"""Job recommendation: a hybrid recommender.

Every open job gets a 0-100 score from seven signals:
  skills 35  - share of the job's required skills the student has
  text   15  - TF-IDF cosine similarity between the student's profile text and the job text
  prefs  15  - preferred roles, categories, locations and job types
  academic 10 - how far the student is above the job's marks cut-offs
  behavior 10 - categories and companies the student already applied to or saved
  prior  10  - how often same-department students were selected for this company before (smoothed)
  fresh   5  - newly posted jobs
Eligibility is checked with the same rules used for applying; ineligible jobs are ranked after eligible ones.
"""
import datetime

from django.utils import timezone

from .. import logic
from ..models import Application, Job
from .textutil import clamp, cosine, norm, tfidf, tokens

WEIGHTS = {'skills': 35, 'text': 15, 'prefs': 15, 'academic': 10, 'behavior': 10, 'prior': 10, 'fresh': 5}


def student_text(s):
    parts = [s.department, s.degree, ' '.join(x['n'] for x in s.skills), ' '.join(x['n'] for x in s.skills)]
    for p in s.projects.all():
        parts += [p.name, p.tech, p.description]
    for c in s.certs.all():
        parts += [c.name, c.issuer]
    prefs = s.prefs or {}
    parts += list(prefs.get('roles', [])) * 2 + list(prefs.get('cats', []))
    return ' '.join(str(x) for x in parts if x)


def job_text(j):
    return ' '.join([j.title, j.title, j.category, j.description, ' '.join(j.skills), ' '.join(j.skills), j.company.name])


def _prefs_score(s, j):
    prefs = s.prefs or {}
    roles = [r.lower() for r in prefs.get('roles', [])]
    cats, locs, types = prefs.get('cats', []), [x.lower() for x in prefs.get('locs', [])], prefs.get('types', [])
    got, total, why = 0.0, 0.0, []
    if roles:
        total += 1
        title = j.title.lower()
        if any(r in title or title in r or set(tokens(r)) & set(tokens(title)) for r in roles):
            got += 1; why.append('Matches a role you prefer')
    if cats:
        total += 1
        if j.category in cats:
            got += 1; why.append(f'In your preferred area: {j.category}')
    if locs:
        total += 1
        if any(l in j.location.lower() for l in locs) or 'remote' in j.location.lower() and 'remote' in locs:
            got += 1; why.append(f'Located in {j.location}')
    if types:
        total += 1
        if j.job_type in types:
            got += 1
    return (got / total if total else 0.5), why


def _academic_score(s, j):
    margin = (s.percentage - j.min_percentage) / 20.0
    return clamp(0.4 + margin * 0.6)


def _behavior(s):
    cats, cos = {}, {}
    for a in s.applications.select_related('job'):
        cats[a.job.category] = cats.get(a.job.category, 0) + 2
        cos[a.job.company_id] = cos.get(a.job.company_id, 0) + 2
    for sv in s.saved_jobs.select_related('job'):
        cats[sv.job.category] = cats.get(sv.job.category, 0) + 1
        cos[sv.job.company_id] = cos.get(sv.job.company_id, 0) + 1
    return cats, cos


def _prior_rates(department):
    """Smoothed selection rate per company for students of this department."""
    rows = {}
    for a in Application.objects.filter(student__department=department).select_related('job'):
        r = rows.setdefault(a.job.company_id, [0, 0])
        r[1] += 1
        r[0] += a.status == 'Selected'
    return {cid: (sel + 1) / (n + 4) for cid, (sel, n) in rows.items()}


def score_jobs(s, jobs=None):
    today = timezone.localdate()
    jobs = list(jobs if jobs is not None else Job.objects.filter(approved=True, deadline__gte=today).select_related('company'))
    if not jobs:
        return []
    docs = [tokens(job_text(j)) for j in jobs] + [tokens(student_text(s))]
    vecs = tfidf(docs)
    svec = vecs[-1]
    cats, cos = _behavior(s)
    prior = _prior_rates(s.department)
    applied = set(s.applications.values_list('job_id', flat=True))
    saved = set(s.saved_jobs.values_list('job_id', flat=True))
    out = []
    for j, v in zip(jobs, vecs):
        e = logic.eligibility(s, j)
        have = {norm(x['n']) for x in s.skills}
        need = [norm(k) for k in j.skills]
        skills_score = (sum(1 for k in need if k in have) / len(need)) if need else 0.6
        text_score = clamp(cosine(svec, v) * 2.2)
        prefs_score, why = _prefs_score(s, j)
        academic = _academic_score(s, j)
        beh = clamp(cats.get(j.category, 0) / 4.0 * 0.6 + cos.get(j.company_id, 0) / 4.0 * 0.4)
        pr = clamp((prior.get(j.company_id, 0.25) - 0.1) / 0.5)
        fresh = clamp(1 - (timezone.now() - j.created).days / 30.0)
        parts = {'skills': skills_score, 'text': text_score, 'prefs': prefs_score, 'academic': academic, 'behavior': beh, 'prior': pr, 'fresh': fresh}
        score = round(sum(parts[k] * w for k, w in WEIGHTS.items()))
        reasons = []
        if need and skills_score >= 0.8:
            reasons.append(f'You already have {sum(1 for k in need if k in have)} of {len(need)} required skills')
        elif need and skills_score >= 0.5:
            reasons.append(f'You have {sum(1 for k in need if k in have)} of {len(need)} required skills')
        reasons += why
        if text_score >= 0.45:
            reasons.append('Your projects and profile are similar to this role')
        if beh >= 0.5:
            reasons.append('Similar to jobs you applied to or saved')
        if prior.get(j.company_id, 0) >= 0.4:
            reasons.append(f'Students from {s.department} have been hired here before')
        if academic >= 0.8:
            reasons.append('Your marks are comfortably above the cut-off')
        days = (j.deadline - today).days
        if 0 <= days <= 5:
            reasons.append(f'Closes in {days} day{"s" if days != 1 else ""}')
        out.append({'job': j, 'score': score, 'eligible': e['ok'], 'missing': e['missing'], 'blockers': e['why'],
                    'reasons': reasons[:4], 'parts': {k: round(v * 100) for k, v in parts.items()},
                    'applied': j.id in applied, 'saved': j.id in saved, 'days': days})
    return out


def recommend(s, limit=10, include_applied=False):
    scored = score_jobs(s)
    if not include_applied:
        scored = [x for x in scored if not x['applied']]
    scored.sort(key=lambda x: (not x['eligible'], -x['score']))
    return scored[:limit]


def candidate_scores(job, students):
    """Rank applicants for one job (recruiter view): skills 50, text similarity 20, marks 15, portfolio 10, school and backlogs 5."""
    students = list(students)
    if not students:
        return {}
    docs = [tokens(job_text(job))] + [tokens(student_text(s)) for s in students]
    vecs = tfidf(docs)
    need = [norm(k) for k in job.skills]
    out = {}
    for s, v in zip(students, vecs[1:]):
        have = {norm(x['n']) for x in s.skills}
        hit = [k for k in need if k in have]
        skills = len(hit) / len(need) if need else 0.6
        text = clamp(cosine(vecs[0], v) * 2.2)
        marks = clamp(0.4 + (s.percentage - job.min_percentage) / 20.0 * 0.6)
        n_proj, n_cert = s.projects.count(), s.certs.count()
        portfolio = clamp(n_proj * 0.3 + n_cert * 0.2 + (0.2 if s.resume else 0))
        school = clamp(((s.p10 + s.p12) / 2) / 100 - 0.1 * s.backlogs)
        score = round(skills * 50 + text * 20 + marks * 15 + portfolio * 10 + school * 5)
        why = []
        if need:
            why.append(f'{len(hit)} of {len(need)} required skills')
        if marks >= 0.8:
            why.append(f'{s.percentage:g}% is well above the cut-off')
        if n_proj:
            why.append(f'{n_proj} project{"s" if n_proj != 1 else ""}')
        if text >= 0.45:
            why.append('Profile text is close to the job description')
        out[s.id] = {'score': score, 'skills': round(skills * 100), 'missing': [k for k in need if k not in have], 'why': why[:4]}
    return out
