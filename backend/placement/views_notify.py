"""Email / SMS settings (student) and the notification centre (admin)."""
import datetime

from django.db.models import Count
from django.http import JsonResponse
from django.utils import timezone

from . import logic, notifier
from .models import ContactMessage, DEPARTMENTS, MessageLog, Notification, Student
from .views import ApiError, api, need, text as clean


@api('student')
def s_notify_settings(request):
    s = request.me
    if request.method == 'PUT':
        d = request.data
        prefs = dict(s.prefs or {})
        prefs['notify'] = {'email': bool(d.get('email')), 'sms': bool(d.get('sms'))}
        if prefs['notify']['sms'] and not notifier.phone_number(s.phone):
            raise ApiError('Add a valid mobile number in My Profile to receive SMS alerts.')
        s.prefs = prefs
        s.save(update_fields=['prefs'])
    else:
        need(request, 'GET')
    return JsonResponse({'np': notifier.prefs_for(s), 'nch': notifier.channels(), 'phone_ok': bool(notifier.phone_number(s.phone))})


@api('student')
def s_contact(request):
    need(request, 'POST')
    message = clean(request.data.get('message'), 1500)
    topic = clean(request.data.get('topic'), 80)
    if len(message) < 5:
        raise ApiError('Write a message of at least 5 characters.')
    s = request.me
    text = f'[{topic}] {message}' if topic else message
    ContactMessage.objects.create(name=s.name, email=s.user.email, message=text, student=s)
    logic.log(f'Placement cell message from {s.name} ({s.user.email})')
    return JsonResponse({'ok': True})


def s_log(m):
    return {'id': m.id, 'ch': m.channel, 'pv': m.provider, 'to': m.to_addr, 'sj': m.subject, 'b': m.body, 'st': m.status, 'er': m.error,
            'at': int(m.created.timestamp() * 1000), 'sn': m.student.name if m.student else '', 'broadcast': m.is_broadcast}


@api('admin')
def a_messages(request):
    need(request, 'GET')
    qs = MessageLog.objects.select_related('student__user')
    if request.GET.get('channel') in ('email', 'sms'):
        qs = qs.filter(channel=request.GET['channel'])
    week = timezone.now() - datetime.timedelta(days=7)
    counts = {(r['channel'], r['status']): r['n'] for r in MessageLog.objects.filter(created__gte=week).values('channel', 'status').annotate(n=Count('id'))}
    stats = {c: {'sent': counts.get((c, 'sent'), 0), 'failed': counts.get((c, 'failed'), 0)} for c in ('email', 'sms')}
    s = Student.objects.filter(status='Active', onboarded=True)
    optin = {'email': sum(notifier.prefs_for(x)['email'] and bool(x.user.email) for x in s),
             'sms': sum(notifier.prefs_for(x)['sms'] and bool(notifier.phone_number(x.phone)) for x in s), 'total': s.count()}
    inquiries = [{
        'id': m.id, 'name': m.name, 'email': m.email, 'message': m.message,
        'at': int(m.created.timestamp() * 1000), 'read': m.read,
        'student': m.student_id,
    } for m in ContactMessage.objects.select_related('student').order_by('-created', '-id')[:100]]
    return JsonResponse({
        'items': [s_log(m) for m in qs[:200]], 'stats': stats, 'channels': notifier.channels(),
        'optin': optin, 'inquiries': inquiries,
        'unread_inquiries': sum(not m.read for m in ContactMessage.objects.all()),
    })


@api('admin')
def a_message_test(request):
    need(request, 'POST')
    ch = request.data.get('channel')
    if ch == 'email':
        to = clean(request.data.get('to'), 120) or request.admin.email
        if not to or '@' not in to:
            raise ApiError('Enter an email address for the test message.')
        ok = notifier.send_email(None, 'This is a test email from the CareerTrack placement portal.', 'CareerTrack: test email', to=to, name='Admin')
    elif ch == 'sms':
        number = notifier.phone_number(clean(request.data.get('to'), 20))
        if not number:
            raise ApiError('Enter a valid mobile number, for example 9876543210.')
        ok = notifier.send_sms(None, 'This is a test SMS from the placement portal.', to=number)
    else:
        raise ApiError('Choose email or sms.')
    last = MessageLog.objects.first()
    return JsonResponse({'ok': ok, 'message': s_log(last) if last else None})


@api('admin')
def a_message_read(request, pk):
    need(request, 'POST')
    message = ContactMessage.objects.filter(pk=pk).first()
    if not message:
        raise ApiError('Message not found.', 404)
    message.read = True
    message.save(update_fields=['read'])
    return JsonResponse({'ok': True})


@api('admin')
def a_broadcast(request):
    need(request, 'POST')
    msg = clean(request.data.get('text'), 280)
    if len(msg) < 5:
        raise ApiError('Write the announcement (at least 5 characters).')
    deps = [d for d in request.data.get('departments', []) if d in DEPARTMENTS]
    students = Student.objects.filter(status='Active', onboarded=True).select_related('user')
    if deps:
        students = students.filter(department__in=deps)
    notices = [Notification(student=s, kind='announcement', text=msg) for s in students]
    Notification.objects.bulk_create(notices)
    notifier.dispatch(notices, force_sms=bool(request.data.get('urgent')), is_broadcast=True)
    logic.log(f'Announcement sent to {len(notices)} students' + (f' ({", ".join(deps)})' if deps else ''))
    return JsonResponse({'ok': True, 'sent': len(notices)})
