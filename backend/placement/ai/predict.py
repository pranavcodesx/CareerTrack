"""Career-readiness / placement prediction.

A logistic-regression model on 11 profile and activity features, trained with plain gradient descent on the students
already in the database (label = the student has a Selected application). It is pulled towards a sensible prior, so
with only a handful of students it behaves like a transparent scoring formula and becomes more data-driven as more
students are placed. Everything is pure Python: no scikit-learn or numpy needed.
"""
import math
import time

from django.utils import timezone

from .. import logic
from ..models import Application, Job, Student
from .textutil import clamp

FEATURES = [
    # key, label, prior weight, advice shown when this is the weakest area
    ('pct', 'Academic percentage', 2.2, 'Keep your academic score up'),
    ('p10', '10th marks', 0.6, ''),
    ('p12', '12th / diploma marks', 0.6, ''),
    ('backlogs', 'Backlogs', -1.8, 'Clear your backlogs as early as you can'),
    ('skills', 'Technical skills', 1.8, 'Add more technical skills to your profile'),
    ('projects', 'Projects', 1.2, 'Add a project that shows real work'),
    ('certs', 'Certifications', 0.8, 'Add a relevant certification'),
    ('resume', 'Resume uploaded', 0.9, 'Upload your resume'),
    ('apps', 'Application activity', 1.4, 'Apply to the jobs you are eligible for'),
    ('match', 'Skill match with open jobs', 1.6, 'Learn the skills open jobs ask for'),
    ('reach', 'Jobs you are eligible for', 1.2, 'Raise your skill match to unlock more jobs'),
]
KEYS = [f[0] for f in FEATURES]
PRIOR = [f[2] for f in FEATURES]
PRIOR_BIAS = -7.0
_cache = {'key': None, 'at': 0, 'model': None}


def _sigmoid(z):
    return 1 / (1 + math.exp(-max(-30, min(30, z))))


def _open_jobs():
    return list(Job.objects.filter(approved=True, deadline__gte=timezone.localdate()).select_related('company'))


def features(s, jobs=None, apps=None, projects=None, certs=None):
    jobs = _open_jobs() if jobs is None else jobs
    mine = [j for j in jobs if s.department in j.departments] or jobs
    matches, ok = [], 0
    for j in mine:
        e = logic.eligibility(s, j)
        matches.append(e['match'] / 100.0)
        ok += e['ok']
    tech = [x for x in s.skills if x.get('c') != 'soft']
    n_apps = s.applications.count() if apps is None else apps
    n_proj = s.projects.count() if projects is None else projects
    n_cert = s.certs.count() if certs is None else certs
    return {
        'pct': clamp(s.percentage / 100.0), 'p10': clamp(s.p10 / 100.0), 'p12': clamp(s.p12 / 100.0),
        'backlogs': min(s.backlogs, 5) / 5.0, 'skills': min(len(tech), 10) / 10.0, 'projects': min(n_proj, 4) / 4.0,
        'certs': min(n_cert, 3) / 3.0, 'resume': 1.0 if s.resume else 0.0, 'apps': min(n_apps, 8) / 8.0,
        'match': sum(matches) / len(matches) if matches else 0.0, 'reach': ok / len(mine) if mine else 0.0,
    }


def _vec(f):
    return [f[k] for k in KEYS]


def _train(rows, labels):
    n = len(rows)
    w, b = PRIOR[:], PRIOR_BIAS
    if n < 10 or len(set(labels)) < 2:
        return w, b, 'prior'
    reg, lr = 3.0 / n, 0.6
    for _ in range(400):
        gw, gb = [0.0] * len(w), 0.0
        for x, y in zip(rows, labels):
            err = _sigmoid(sum(wi * xi for wi, xi in zip(w, x)) + b) - y
            gb += err
            for i, xi in enumerate(x):
                gw[i] += err * xi
        for i in range(len(w)):
            w[i] -= lr * (gw[i] / n + reg * (w[i] - PRIOR[i]))
        b -= lr * (gb / n + reg * (b - PRIOR_BIAS))
    return w, b, 'trained'


def model():
    """Train (or reuse) the model. Returns a dict with weights, cohort means and training info."""
    sig = (Student.objects.filter(onboarded=True).count(), Application.objects.filter(status='Selected').count())
    if _cache['model'] and _cache['key'] == sig and time.time() - _cache['at'] < 300:
        return _cache['model']
    jobs = _open_jobs()
    students = list(Student.objects.filter(onboarded=True).prefetch_related('projects', 'certs', 'applications'))
    placed = set(Application.objects.filter(status='Selected').values_list('student_id', flat=True))
    rows = [_vec(features(s, jobs, len(s.applications.all()), len(s.projects.all()), len(s.certs.all()))) for s in students]
    labels = [1 if s.id in placed else 0 for s in students]
    w, b, kind = _train(rows, labels)
    means = [sum(r[i] for r in rows) / len(rows) for i in range(len(KEYS))] if rows else [0.5] * len(KEYS)
    hits = sum((_sigmoid(sum(wi * xi for wi, xi in zip(w, r)) + b) >= 0.5) == bool(y) for r, y in zip(rows, labels))
    m = {'w': w, 'b': b, 'kind': kind, 'n': len(students), 'placed': len(placed & {s.id for s in students}), 'means': means,
         'fit': round(hits / len(rows) * 100) if rows else 0}
    _cache.update(key=sig, at=time.time(), model=m)
    return m


def _p(m, f):
    return _sigmoid(sum(w * f[k] for w, k in zip(m['w'], KEYS)) + m['b'])


def band(p):
    return 'High' if p >= 0.7 else 'Medium' if p >= 0.4 else 'Needs work'


def predict(s):
    m = model()
    f = features(s)
    p = _p(m, f)
    contrib = []
    for i, (key, label, _, advice) in enumerate(FEATURES):
        contrib.append({'key': key, 'label': label, 'impact': round(m['w'][i] * (f[key] - m['means'][i]), 2), 'advice': advice})
    contrib.sort(key=lambda c: c['impact'])
    negatives = [c for c in contrib if c['impact'] < -0.05 and c['advice']][:3]
    positives = [c for c in reversed(contrib) if c['impact'] > 0.05][:3]

    # "what if" - how much each realistic improvement would move the probability
    n_tech = round(f['skills'] * 10)
    ideas = []

    def tryit(label, **change):
        g = dict(f)
        g.update(change)
        d = _p(m, g) - p
        if d > 0.004:
            ideas.append({'label': label, 'gain': round(d * 100)})
    if f['skills'] < 1:
        tryit('Learn 2 more technical skills', skills=min(1.0, f['skills'] + 0.2), match=min(1.0, f['match'] + 0.08), reach=min(1.0, f['reach'] + 0.1))
    if f['projects'] < 1:
        tryit('Add one more project', projects=min(1.0, f['projects'] + 0.25))
    if f['certs'] < 1:
        tryit('Earn one certification', certs=min(1.0, f['certs'] + 1 / 3))
    if not f['resume']:
        tryit('Upload your resume', resume=1.0)
    if f['apps'] < 1:
        tryit('Apply to 2 more jobs', apps=min(1.0, f['apps'] + 0.25))
    ideas.sort(key=lambda x: -x['gain'])
    placed = s.applications.filter(status='Selected').exists()
    return {'probability': round(p * 100), 'band': band(p), 'placed': placed, 'strengths': positives, 'weaknesses': negatives,
            'ideas': ideas[:4], 'model': {'kind': m['kind'], 'students': m['n'], 'placed': m['placed'], 'fit': m['fit']},
            'features': {k: round(v * 100) for k, v in f.items()}, 'technical_skills': n_tech}


def predict_all():
    """Probability for every onboarded, not yet placed student (used by the admin analytics)."""
    m = model()
    jobs = _open_jobs()
    placed = set(Application.objects.filter(status='Selected').values_list('student_id', flat=True))
    out = []
    for s in Student.objects.filter(onboarded=True, status='Active').prefetch_related('projects', 'certs', 'applications'):
        if s.id in placed:
            continue
        f = features(s, jobs, len(s.applications.all()), len(s.projects.all()), len(s.certs.all()))
        p = _p(m, f)
        weak = sorted(((m['w'][i] * (f[k] - m['means'][i]), FEATURES[i][1], FEATURES[i][3]) for i, k in enumerate(KEYS)), key=lambda x: x[0])
        out.append({'student': s, 'p': round(p * 100), 'why': [w[1] for w in weak[:2] if w[0] < -0.05], 'advice': next((w[2] for w in weak if w[2] and w[0] < -0.05), '')})
    return out
