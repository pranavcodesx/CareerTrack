"""Email verification for new accounts and passwordless OTP login (students and recruiters)."""
from django.conf import settings
from django.contrib.auth.models import User
from django.http import JsonResponse

from . import authcodes, logic
from .views import ApiError, api, need, new_token, text

OTP_ROLES = ('student', 'recruiter')           # admin accounts always use a password


def dev(code):
    return {'dev_code': code} if settings.DEBUG else {}          # shown on screen only while developing


def _issue_and_send(user, purpose):
    try:
        code = authcodes.issue(user, purpose)
    except authcodes.CodeError as e:
        raise ApiError(e.message, e.status)
    authcodes.email_code(user, code, purpose)
    return code


def send_verification(user):
    return _issue_and_send(user, 'verify')


@api()
def verify(request):
    need(request, 'POST')
    email = text(request.data.get('email')).lower()
    u = User.objects.filter(username=email).first()
    if not u or not authcodes.is_unverified(u):
        raise ApiError('That code is not valid. Ask for a new one.', 400)
    if not authcodes.check(u, 'verify', request.data.get('code')):
        raise ApiError('That code is wrong or has expired. Check the latest email or ask for a new code.', 400)
    u.is_active = True
    u.save(update_fields=['is_active'])
    if hasattr(u, 'student'):
        logic.notify(u.student, 'Welcome to CareerTrack! Complete your profile to see jobs you are eligible for.')
        logic.log(f'New student registered: {u.first_name}')
        return JsonResponse({'ok': True, 'role': 'student', 'token': new_token(u), 'onboarded': False})
    if hasattr(u, 'recruiter'):
        logic.log(f'New recruiter request: {u.first_name} from {u.recruiter.company_name}')
        return JsonResponse({'ok': True, 'role': 'recruiter', 'status': 'Pending'})
    return JsonResponse({'ok': True})


@api()
def resend(request):
    need(request, 'POST')
    u = User.objects.filter(username=text(request.data.get('email')).lower()).first()
    out = {'sent': True}
    if u and authcodes.is_unverified(u):
        out.update(dev(_issue_and_send(u, 'verify')))
    return JsonResponse(out)


def _otp_user(email, role):
    u = User.objects.filter(username=email, is_active=True, is_staff=False).first()
    if not u or role not in OTP_ROLES:
        return None
    if role == 'student' and not hasattr(u, 'student'):
        return None
    if role == 'recruiter' and not (hasattr(u, 'recruiter') and u.recruiter.status == 'Approved'):
        return None
    return u


@api()
def otp_request(request):
    need(request, 'POST')
    role = request.data.get('role')
    if role not in OTP_ROLES:
        raise ApiError('Login with a code is available for students and recruiters. Admins use their password.')
    u = _otp_user(text(request.data.get('email')).lower(), role)
    out = {'sent': True}                              # the same answer whether or not the account exists
    if u:
        out.update(dev(_issue_and_send(u, 'login')))
    return JsonResponse(out)


@api()
def otp_verify(request):
    need(request, 'POST')
    role = request.data.get('role')
    u = _otp_user(text(request.data.get('email')).lower(), role)
    if not u or not authcodes.check(u, 'login', request.data.get('code')):
        raise ApiError('That code is wrong or has expired. Ask for a new one.', 401)
    return JsonResponse({'token': new_token(u), 'role': role, 'onboarded': u.student.onboarded if role == 'student' else True})
