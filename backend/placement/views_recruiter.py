"""Recruiter portal API: company representatives manage their own jobs and applicants. Admin approval endpoints are here too."""
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.utils import timezone

from . import logic, notifier, serializers as ser
from .ai import recommend, recruiter_ai
from .models import Application, Company, Drive, Interview, Job, Recruiter, RecruiterNotification, Setting
from .views import (ApiError, EMAIL_RE, api, cancel_interview, check_password, job_fields, need, phone10, schedule_interview, text,
                    update_interview)

RECRUITER_STATUSES = ('In Review', 'Shortlisted', 'Selected', 'Rejected')


@api()
def r_register(request):
    need(request, 'POST')
    d = request.data
    name, email = text(d.get('name'), 80), text(d.get('email')).lower()
    company = text(d.get('company'), 120)
    if len(name) < 2: raise ApiError('Enter your full name.')
    if not EMAIL_RE.match(email): raise ApiError('Enter a valid work email address.')
    if len(company) < 2: raise ApiError('Enter your company name.')
    phone = phone10(d.get('phone'))
    check_password(d.get('password'))
    if User.objects.filter(username=email).exists():
        raise ApiError('An account with this email already exists.', 409)
    u = User.objects.create_user(username=email, email=email, password=d['password'], first_name=name, is_active=False)
    r = Recruiter.objects.create(user=u, company_name=company, designation=text(d.get('designation'), 80), phone=phone)
    match = Company.objects.filter(name__iexact=company).first()
    if match:
        r.company = match
        r.save(update_fields=['company'])
    from .views_authcodes import dev, send_verification
    code = send_verification(u)
    return JsonResponse(dict({'verify': True, 'email': email}, **dev(code)))


PRIVATE = ('dob', 'gn', 'ad', 'pref', 'step', 'ob', 'jn', 'sec', 'pp', 'b')


def candidate(s):
    """A student as the recruiter sees them: academic and professional details only, no birth date, address or preferences."""
    d = ser.s_student(s)
    for k in PRIVATE:
        d.pop(k, None)
    return d


def payload(r):
    c = r.company
    jobs = list(Job.objects.filter(company=c).select_related('posted_by').order_by('-id'))
    apps = list(Application.objects.filter(job__company=c).select_related('student__user', 'job')
                .prefetch_related('events', 'student__projects', 'student__certs'))
    by_job = {}
    for a in apps:
        by_job.setdefault(a.job_id, []).append(a)
    scores = {j.id: recommend.candidate_scores(j, [a.student for a in by_job.get(j.id, [])]) for j in jobs}
    students = {}
    out_apps = []
    for a in apps:
        students[a.student_id] = candidate(a.student)
        out_apps.append(dict(ser.s_app(a), ai=scores[a.job_id].get(a.student_id, {})))
    ivs = Interview.objects.filter(application__job__company=c).order_by('scheduled')
    pol = Setting.get()
    return {
        # same keys as the admin payload so the shared front-end helpers work unchanged
        'admin': {'n': r.name, 'e': r.user.email, 'org': c.name, 'ph': r.phone, 'ds': r.designation},
        'cos': [ser.s_company(c)], 'st': list(students.values()), 'apps': out_apps, 'iv': [ser.s_interview(i) for i in ivs],
        'jobs': [dict(ser.s_job(j), na=len(by_job.get(j.id, [])), mine=int(j.posted_by_id == r.id)) for j in jobs],
        'dr': [ser.s_drive(d, d.registrations.count()) for d in Drive.objects.filter(company=c).order_by('drive_date')],
        'pol': {'one': int(pol.one_offer), 'dream': pol.dream_multiplier},
        'na': ser.s_notes(r.notifications.all()[:100]), 'resources': [], 'dreg': [],
        'me': {'id': r.id, 'n': r.name, 'e': r.user.email, 'p': r.phone, 'ds': r.designation},
    }


@api('recruiter')
def r_boot(request):
    need(request, 'GET')
    return JsonResponse(payload(request.rec))


@api('recruiter')
def r_read(request):
    need(request, 'POST')
    notifications = RecruiterNotification.objects.filter(recruiter=request.rec)
    if request.data.get('id'):
        try:
            notification_id = int(request.data['id'])
        except (TypeError, ValueError):
            raise ApiError('Invalid notification.')
        notifications = notifications.filter(pk=notification_id)
    notifications.update(read=True)
    return JsonResponse({'ok': True})


@api('recruiter')
def r_company(request):
    need(request, 'PUT')
    c, d = request.rec.company, request.data
    c.tagline, c.about = text(d.get('tg'), 120), text(d.get('ab'), 2000)
    c.employees, c.countries, c.phone = text(d.get('em'), 30), text(d.get('ct'), 30), text(d.get('p'), 30)
    web = text(d.get('w'), 200)
    if web and not web.lower().startswith(('http://', 'https://')):
        raise ApiError('The website must start with http:// or https://')
    c.website = web
    c.save()
    logic.log(f'{request.rec.name} updated the company profile of {c.name}')
    return JsonResponse({'ok': True})


@api('recruiter')
def r_jobs(request):
    need(request, 'POST')
    j = Job(approved=False, posted_by=request.rec)
    data = dict(request.data, c=request.rec.company_id)
    job_fields(j, data)
    logic.log(f'Job awaiting approval: {j.title} at {j.company.name} (posted by {request.rec.name})')
    return JsonResponse({'ok': True, 'id': j.id, 'pending': True})


def own_job(request, pk):
    j = Job.objects.filter(pk=pk, company_id=request.rec.company_id).first()
    if not j:
        raise ApiError('Job not found.', 404)
    return j


@api('recruiter')
def r_job(request, pk):
    j = own_job(request, pk)
    if request.method == 'DELETE':
        if j.applications.exists():
            raise ApiError('This job already has applications, so it cannot be deleted. Ask the placement cell to close it.', 409)
        logic.log(f'Job removed by recruiter: {j.title} at {j.company.name}')
        j.delete()
    else:
        need(request, 'PUT')
        job_fields(j, dict(request.data, c=request.rec.company_id))
        logic.log(f'Job edited by recruiter: {j.title} at {j.company.name}')
    return JsonResponse({'ok': True})


def own_application(request, pk):
    a = Application.objects.filter(pk=pk, job__company_id=request.rec.company_id).select_related('student__user', 'job__company').first()
    if not a:
        raise ApiError('Application not found.', 404)
    return a


@api('recruiter')
def r_app_status(request, pk):
    need(request, 'PUT')
    a = own_application(request, pk)
    new = request.data.get('status')
    if new not in RECRUITER_STATUSES:
        raise ApiError('Choose In Review, Shortlisted, Selected or Rejected.')
    err = logic.set_status(a, new)
    if err:
        raise ApiError(err, 409)
    return JsonResponse({'ok': True})


@api('recruiter')
def r_app_interviews(request, pk):
    need(request, 'POST')
    a = own_application(request, pk)
    i = schedule_interview(a, request.data)
    return JsonResponse({'ok': True, 'interview': ser.s_interview(i)})


@api('recruiter')
def r_interview(request, pk):
    i = Interview.objects.filter(pk=pk, application__job__company_id=request.rec.company_id).select_related('application__student', 'application__job__company').first()
    if not i:
        raise ApiError('Interview not found.', 404)
    if request.method == 'DELETE':
        cancel_interview(i)
    else:
        need(request, 'PUT')
        update_interview(i, request.data)
    return JsonResponse({'ok': True})


@api('recruiter')
def r_jd(request):
    need(request, 'POST')
    d = request.data
    title = text(d.get('t'), 120)
    if len(title) < 3:
        raise ApiError('Enter the job title first.')
    skills = d.get('sk') if isinstance(d.get('sk'), list) else [x for x in str(d.get('sk') or '').split(',')]
    try:
        min_pct = float(d.get('min')) if d.get('min') not in (None, '') else None
        backlogs = int(d.get('mb')) if d.get('mb') not in (None, '') else None
    except (TypeError, ValueError):
        raise ApiError('Marks and backlogs must be numbers.')
    return JsonResponse(recruiter_ai.write_job_description(title, skills, text(d.get('ty'), 20) or 'Full Time', text(d.get('l'), 80),
                                                           [x for x in d.get('d', []) if isinstance(x, str)], min_pct, backlogs))


@api('recruiter')
def r_brief(request, pk):
    need(request, 'GET')
    return JsonResponse(recruiter_ai.brief(own_application(request, pk)))


# ---------------------------------------------------------------- admin side
@api('admin')
def a_job_approve(request, pk):
    need(request, 'POST')
    j = Job.objects.filter(pk=pk).select_related('company', 'posted_by__user').first()
    if not j:
        raise ApiError('Job not found.', 404)
    if request.data.get('reject'):
        who = j.posted_by
        logic.log(f'Job rejected: {j.title} at {j.company.name}')
        if who:
            RecruiterNotification.objects.create(recruiter=who, text=f'Job not approved: {j.title} at {j.company.name}')
            notifier.send_email(None, f'Your job posting "{j.title}" was not approved by the placement cell. Please contact them for details.',
                                'CareerTrack: job not approved', to=who.user.email, name=who.name)
        j.delete()
        return JsonResponse({'ok': True, 'rejected': True})
    j.approved = True
    j.save(update_fields=['approved'])
    n = logic.notify_job_candidates(j, 'job_announcement', f'New job: {j.title} at {j.company.name}, apply before {j.deadline:%d %b %Y}')
    logic.log(f'Job approved: {j.title} at {j.company.name} ({n} eligible students notified)')
    if j.posted_by:
        RecruiterNotification.objects.create(recruiter=j.posted_by, text=f'Job approved: {j.title} at {j.company.name}')
        notifier.send_email(None, f'Your job posting "{j.title}" is now live for students.', 'CareerTrack: job approved', to=j.posted_by.user.email, name=j.posted_by.name)
    return JsonResponse({'ok': True, 'notified': n})


@api('admin')
def a_recruiter(request, pk):
    r = Recruiter.objects.filter(pk=pk).select_related('user', 'company').first()
    if not r:
        raise ApiError('Recruiter not found.', 404)
    if request.method == 'DELETE':
        logic.log(f'Recruiter removed: {r.name}')
        r.user.delete()
        return JsonResponse({'ok': True})
    need(request, 'PUT')
    status = request.data.get('st')
    if status not in ('Pending', 'Approved', 'Rejected', 'Disabled'):
        raise ApiError('Invalid status.')
    if request.data.get('c'):
        comp = Company.objects.filter(pk=request.data['c']).first()
        if not comp:
            raise ApiError('Company not found.')
        r.company = comp
    if status == 'Approved' and not r.company_id:
        comp = Company.objects.filter(name__iexact=r.company_name).first() or Company.objects.create(name=r.company_name, status='Active')
        r.company = comp
    was = r.status
    r.status = status
    r.save()
    if status == 'Approved' and was != 'Approved':
        notifier.send_email(None, f'Your recruiter account for {r.company.name} is approved. You can now log in to the recruiter portal.',
                            'CareerTrack: account approved', to=r.user.email, name=r.name)
    if status == 'Rejected' and was != 'Rejected':
        notifier.send_email(None, 'Your recruiter account request was not approved. Please contact the placement cell for details.',
                            'CareerTrack: account request', to=r.user.email, name=r.name)
    logic.log(f'Recruiter {r.name} marked {status}')
    return JsonResponse({'ok': True, 'recruiter': ser.s_recruiter(r)})
