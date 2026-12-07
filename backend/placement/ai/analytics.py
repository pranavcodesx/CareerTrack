"""Advanced placement analytics for the admin: funnel, department and company performance, trends, skill supply vs demand,
students at risk and plain-language insights. All computed from the live database."""
import datetime
import statistics

from django.utils import timezone

from .. import logic
from ..models import DEPARTMENTS, Application, AptitudeAttempt, Company, Interview, Job, StatusEvent, Student
from . import predict
from .textutil import norm

PIPELINE = ['Applied', 'In Review', 'Shortlisted', 'Interview', 'Selected']
RANK = {s: i for i, s in enumerate(PIPELINE)}


def _month_keys(n=12):
    today = timezone.localdate()
    keys = []
    for back in range(n - 1, -1, -1):
        y, m = today.year, today.month - back
        while m <= 0:
            m += 12; y -= 1
        keys.append((y, m))
    return keys


def build():
    today = timezone.localdate()
    students = list(Student.objects.filter(onboarded=True).prefetch_related('applications'))
    apps = list(Application.objects.select_related('job__company', 'student').prefetch_related('events'))
    sel = [a for a in apps if a.status == 'Selected']
    placed_ids = {a.student_id for a in sel}
    best = {}
    for a in sel:
        best[a.student_id] = max(best.get(a.student_id, 0), logic.pk_max(a.job.package))
    jobs = list(Job.objects.filter(approved=True))
    open_jobs = [j for j in jobs if j.deadline >= today]

    # ---- funnel: an application counts for a stage if it ever reached it
    reached = {s: 0 for s in PIPELINE}
    rejected = closed = 0
    for a in apps:
        top = RANK.get(a.status, -1)
        for e in a.events.all():
            top = max(top, RANK.get(e.status, -1))
        top = max(top, 0)
        for s in PIPELINE:
            if top >= RANK[s]:
                reached[s] += 1
        rejected += a.status == 'Rejected'
        closed += a.status == 'Closed'
    funnel = []
    for i, s in enumerate(PIPELINE):
        prev = reached[PIPELINE[i - 1]] if i else reached[s]
        funnel.append({'stage': s, 'n': reached[s], 'of_prev': round(reached[s] / prev * 100) if prev else 0,
                       'of_first': round(reached[s] / reached['Applied'] * 100) if reached['Applied'] else 0})

    # ---- departments
    depts = []
    for d in DEPARTMENTS:
        ds = [s for s in students if s.department == d]
        ids = {s.id for s in ds}
        pl = ids & placed_ids
        packages = [best[i] for i in pl]
        depts.append({'d': d, 'students': len(ds), 'placed': len(pl), 'rate': round(len(pl) / len(ds) * 100) if ds else 0,
                      'apps': sum(1 for a in apps if a.student_id in ids), 'applied': sum(1 for s in ds if len(s.applications.all())),
                      'avg_pkg': round(sum(packages) / len(packages), 1) if packages else 0, 'avg_pct': round(sum(s.percentage for s in ds) / len(ds)) if ds else 0})

    # ---- companies
    cos = {}
    for a in apps:
        c = cos.setdefault(a.job.company_id, {'id': a.job.company_id, 'n': a.job.company.name, 'apps': 0, 'interviewed': 0, 'offers': 0, 'jobs': set()})
        c['apps'] += 1
        c['jobs'].add(a.job_id)
        top = RANK.get(a.status, -1)
        for e in a.events.all():
            top = max(top, RANK.get(e.status, -1))
        c['interviewed'] += top >= RANK['Interview']
        c['offers'] += a.status == 'Selected'
    companies = sorted(({**c, 'jobs': len(c['jobs']), 'rate': round(c['offers'] / c['apps'] * 100) if c['apps'] else 0} for c in cos.values()),
                       key=lambda c: (-c['offers'], -c['apps']))[:10]

    # ---- monthly trend
    keys = _month_keys()
    appm = {k: 0 for k in keys}
    offm = {k: 0 for k in keys}
    for a in apps:
        d = timezone.localtime(a.created)
        if (d.year, d.month) in appm:
            appm[(d.year, d.month)] += 1
    for e in StatusEvent.objects.filter(status='Selected'):
        d = timezone.localtime(e.date)
        if (d.year, d.month) in offm:
            offm[(d.year, d.month)] += 1
    trend = [{'m': datetime.date(y, m, 1).strftime('%b'), 'apps': appm[(y, m)], 'offers': offm[(y, m)]} for y, m in keys]

    # ---- time to offer
    days = []
    for a in sel:
        ev = [e for e in a.events.all() if e.status == 'Selected']
        if ev:
            days.append(max(0, (ev[-1].date - a.created).days))

    # ---- packages
    pk = sorted(best.values())
    bands = [('Below 4 LPA', 0, 4), ('4 - 6 LPA', 4, 6), ('6 - 10 LPA', 6, 10), ('10 LPA +', 10, 10 ** 6)]
    dist = [{'l': l, 'n': sum(1 for x in pk if lo <= x < hi)} for l, lo, hi in bands]

    # ---- skills: demand (jobs) vs supply (students)
    demand = {}
    for j in jobs:
        for k in j.skills:
            demand[norm(k)] = demand.get(norm(k), 0) + 1
    skills = []
    for k, n in sorted(demand.items(), key=lambda kv: -kv[1])[:10]:
        have = sum(1 for s in students if k in {norm(x['n']) for x in s.skills})
        skills.append({'skill': k, 'demand': n, 'supply': round(have / len(students) * 100) if students else 0})

    # ---- risk
    risk = predict.predict_all()
    risk_rows = sorted(({'id': r['student'].id, 'n': r['student'].name, 'd': r['student'].department, 'p': r['p'], 'why': r['why'], 'advice': r['advice'],
                         'apps': len(r['student'].applications.all())} for r in risk), key=lambda r: (r['p'], r['n']))
    at_risk = [r for r in risk_rows if r['p'] < 45][:10]

    # ---- engagement
    attempts = list(AptitudeAttempt.objects.filter(submitted__isnull=False))
    taken = {a.student_id for a in attempts}
    pcs = [round(a.score / a.total * 100) for a in attempts if a.total]
    eng = {'resume': sum(1 for s in students if s.resume), 'never_applied': sum(1 for s in students if not len(s.applications.all())),
           'tested': len(taken & {s.id for s in students}), 'avg_test': round(sum(pcs) / len(pcs)) if pcs else None, 'students': len(students)}

    total, placed = len(students), len(placed_ids & {s.id for s in students})
    rate = round(placed / total * 100) if total else 0
    kpis = {'students': total, 'placed': placed, 'rate': rate, 'offers': len(sel), 'recruiters': len({a.job.company_id for a in sel}),
            'avg_pkg': round(sum(pk) / len(pk), 1) if pk else 0, 'highest': max(pk, default=0), 'open_jobs': len(open_jobs), 'applications': len(apps),
            'interviews': Interview.objects.filter(scheduled__gte=timezone.now()).count(), 'companies': Company.objects.count(),
            'time_to_offer': round(statistics.median(days)) if days else None}

    # ---- insights in plain words
    tips = []
    with_students = [d for d in depts if d['students'] >= 3]       # tiny groups would give misleading percentages
    if len(with_students) >= 2 and total:
        low = min(with_students, key=lambda d: d['rate'])
        high = max(with_students, key=lambda d: d['rate'])
        if rate - low['rate'] >= 15:
            tips.append({'t': 'warn', 'x': f"{low['d']} placement is {rate - low['rate']} points below the campus average ({low['rate']}% against {rate}%). Consider a dedicated drive or resume workshop for this department."})
        if high['rate'] - rate >= 15 and high is not low:
            tips.append({'t': 'good', 'x': f"{high['d']} leads with {high['rate']}% placed. Its approach to preparation could be shared with other departments."})
    drops = [(f['of_prev'], f['stage'], funnel[i - 1]['stage']) for i, f in enumerate(funnel) if i and funnel[i - 1]['n'] >= 3]
    if drops:
        pct, stage, prev = min(drops)
        if pct < 60:
            tips.append({'t': 'warn', 'x': f'The biggest drop in the hiring funnel is from {prev} to {stage}: only {pct}% move ahead.'})
    gaps = [s for s in skills if s['demand'] >= 2 and s['supply'] < 40]
    if gaps:
        g = max(gaps, key=lambda s: s['demand'] * (100 - s['supply']))
        tips.append({'t': 'warn', 'x': f"{g['skill'].title()} is asked for in {g['demand']} jobs but only {g['supply']}% of students list it. A short workshop would widen eligibility."})
    if eng['never_applied']:
        tips.append({'t': 'warn', 'x': f"{eng['never_applied']} student{'s have' if eng['never_applied'] != 1 else ' has'} never applied to a job. Send them a reminder from the Notification centre."})
    if total and eng['resume'] < total:
        tips.append({'t': 'warn', 'x': f"{total - eng['resume']} student{'s have' if total - eng['resume'] != 1 else ' has'} not uploaded a resume, so they cannot apply."})
    idle = [c for c in companies if c['interviewed'] >= 3 and c['offers'] == 0]
    if idle:
        tips.append({'t': 'info', 'x': f"{idle[0]['n']} interviewed {idle[0]['interviewed']} students but has made no offers yet."})
    if kpis['time_to_offer'] is not None:
        tips.append({'t': 'info', 'x': f"Half of the offers come within {kpis['time_to_offer']} days of applying."})
    if at_risk:
        tips.append({'t': 'warn', 'x': f"{len([r for r in risk_rows if r['p'] < 45])} unplaced students have a low placement outlook. Their profiles are listed below with the weakest areas."})
    if not tips:
        tips.append({'t': 'good', 'x': 'No major issues found. Keep an eye on new drives and deadlines.'})

    return {'kpis': kpis, 'funnel': funnel, 'rejected': rejected, 'closed': closed, 'depts': depts, 'companies': companies, 'trend': trend, 'dist': dist,
            'skills': skills, 'at_risk': at_risk, 'risk_total': len([r for r in risk_rows if r['p'] < 45]), 'engagement': eng, 'insights': tips,
            'model': predict.model()['kind'], 'generated': int(timezone.now().timestamp() * 1000)}
