"""Email and SMS delivery for notifications.

Every in-app notification can also be sent by email and, for important events, by SMS. Students choose the channels
in Settings. Delivery results are saved in MessageLog so the admin can see what was sent and what failed.
"""
import base64
import json
import re
import threading
import urllib.error
import urllib.parse
import urllib.request

from django.conf import settings
from django.core.mail import send_mail
from django.db import close_old_connections
from django.utils import html

from .models import MessageLog

IMPORTANT = re.compile(r'interview|selected|shortlisted|offer|drive|closes|deadline|cancelled|rescheduled|urgent', re.I)
DEFAULT_PREFS = {'email': True, 'sms': False}


def prefs_for(student):
    saved = (student.prefs or {}).get('notify') or {}
    return {'email': bool(saved.get('email', DEFAULT_PREFS['email'])), 'sms': bool(saved.get('sms', DEFAULT_PREFS['sms']))}


def channels():
    """What is really configured, so the UI can be honest about it."""
    smtp = settings.EMAIL_BACKEND.endswith('smtp.EmailBackend')
    twilio = settings.SMS_PROVIDER == 'twilio' and bool(settings.TWILIO_ACCOUNT_SID and settings.TWILIO_AUTH_TOKEN and settings.TWILIO_FROM)
    return {'email': 'smtp' if smtp else 'console', 'sms': 'twilio' if twilio else 'console'}


def phone_number(raw):
    digits = re.sub(r'[^\d+]', '', raw or '')
    if digits.startswith('+') and len(digits) >= 11:
        return digits
    digits = digits.lstrip('+')
    if len(digits) == 10:
        return settings.SMS_COUNTRY_CODE + digits
    if len(digits) == 12 and digits.startswith('91'):
        return '+' + digits
    return ''


def _log(student, channel, provider, to, subject, body, status, error='', is_broadcast=False):
    MessageLog.objects.create(student=student, channel=channel, provider=provider, to_addr=to[:160], subject=subject[:200],
                              body=body, status=status, error=str(error)[:300], is_broadcast=is_broadcast)


def subject_for(text):
    t = text.lower()
    tag = ('Interview update' if 'interview' in t else 'Congratulations' if 'selected' in t or 'offer' in t else
           'Placement drive' if 'drive' in t else 'New job' if 'new job' in t else 'Deadline reminder' if 'deadline' in t or 'closes' in t else 'Update')
    return f'CareerTrack: {tag}'


def send_email(student, text, subject=None, to=None, name=None, is_broadcast=False):
    to = to or (student.user.email if student else '')
    if not to:
        return False
    first = (name or student.name).split()[0]
    subject = subject or subject_for(text)
    link = f'{settings.SITE_URL}/app.html#/notifications'
    body = (f'Hi {first},\n\n{text}\n\nOpen CareerTrack: {link}\n\n'
            'You can switch email and SMS alerts on or off in Settings > Notifications.')
    page = (f'<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e6e2fb;border-radius:16px">'
            f'<h2 style="color:#6d4aff;margin:0 0 12px">CareerTrack</h2><p>Hi {html.escape(first)},</p><p style="font-size:16px">{html.escape(text)}</p>'
            f'<p><a href="{link}" style="display:inline-block;background:#6d4aff;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none">Open CareerTrack</a></p>'
            '<p style="color:#6a6790;font-size:12px">Change email and SMS alerts in Settings > Notifications.</p></div>')
    provider = channels()['email']
    try:
        send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [to], html_message=page, fail_silently=False)
        _log(student, 'email', provider, to, subject, text, 'sent', is_broadcast=is_broadcast)
        return True
    except Exception as exc:
        _log(student, 'email', provider, to, subject, text, 'failed', f'{exc.__class__.__name__}: {exc}', is_broadcast)
        return False


def _twilio(to, text):
    url = f'https://api.twilio.com/2010-04-01/Accounts/{settings.TWILIO_ACCOUNT_SID}/Messages.json'
    data = urllib.parse.urlencode({'To': to, 'From': settings.TWILIO_FROM, 'Body': text}).encode()
    req = urllib.request.Request(url, data=data)
    token = base64.b64encode(f'{settings.TWILIO_ACCOUNT_SID}:{settings.TWILIO_AUTH_TOKEN}'.encode()).decode()
    req.add_header('Authorization', f'Basic {token}')
    with urllib.request.urlopen(req, timeout=10) as resp:
        json.load(resp)


def send_sms(student, text, to=None, is_broadcast=False):
    number = to or phone_number(student.phone if student else '')
    if not number:
        return False
    body = ('CareerTrack: ' + text)[:300]
    provider = channels()['sms']
    try:
        if provider == 'twilio':
            _twilio(number, body)
        _log(student, 'sms', provider, number, '', body, 'sent', is_broadcast=is_broadcast)
        return True
    except (urllib.error.URLError, OSError, ValueError) as exc:
        _log(student, 'sms', provider, number, '', body, 'failed', f'{exc.__class__.__name__}: {exc}', is_broadcast)
        return False


def deliver(student, text, force_sms=False, is_broadcast=False):
    prefs = prefs_for(student)
    if prefs['email']:
        send_email(student, text, is_broadcast=is_broadcast)
    if prefs['sms'] and (force_sms or IMPORTANT.search(text)):
        send_sms(student, text, is_broadcast=is_broadcast)


def dispatch(notices, force_sms=False, is_broadcast=False):
    """Send email / SMS for a list of Notification objects (saved or not). Runs in a thread when NOTIFY_ASYNC is on."""
    items = [(n.student, n.text) for n in notices]
    if not items:
        return

    def run():
        try:
            for student, text in items:
                try:
                    deliver(student, text, force_sms, is_broadcast)
                except Exception:           # one bad address must never stop the rest
                    pass
        finally:
            if settings.NOTIFY_ASYNC:
                close_old_connections()
    if settings.NOTIFY_ASYNC:
        threading.Thread(target=run, daemon=True).start()
    else:
        run()
