"""6 digit email codes for verifying a new account and for passwordless (OTP) login."""
import hashlib
import hmac
import secrets

from django.conf import settings
from django.core.cache import cache
from django.utils import timezone

from . import notifier
from .models import AuthCode

LIFETIME = 10 * 60        # seconds a code stays valid
COOLDOWN = 45             # seconds before another code can be requested
MAX_TRIES = 5
MAX_CODES_PER_HOUR = 6   # stops endless fresh codes (each code allows only MAX_TRIES guesses)


class CodeError(Exception):
    def __init__(self, message, status=400):
        super().__init__(message)
        self.message, self.status = message, status


def _digest(user_id, purpose, code):
    return hmac.new(settings.SECRET_KEY.encode(), f'{user_id}:{purpose}:{code}'.encode(), hashlib.sha256).hexdigest()


def issue(user, purpose):
    """Create and return a new code. Raises CodeError when codes are requested too often."""
    if not cache.add(f'codecool:{purpose}:{user.id}', 1, COOLDOWN):
        raise CodeError('Please wait a little before asking for a new code.', 429)
    total_key = f'codes:{purpose}:{user.id}'
    count = cache.get(total_key, 0)
    if count >= MAX_CODES_PER_HOUR:
        cache.delete(f'codecool:{purpose}:{user.id}')
        raise CodeError('Too many codes were requested. Please try again in an hour.', 429)
    cache.set(total_key, count + 1, 3600)
    user.auth_codes.filter(purpose=purpose).delete()
    code = f'{secrets.randbelow(10 ** 6):06d}'
    AuthCode.objects.create(user=user, purpose=purpose, digest=_digest(user.id, purpose, code))
    return code


def check(user, purpose, code, consume=True):
    """True when the code is right and fresh. Wrong guesses are counted and the code is burned after MAX_TRIES."""
    row = user.auth_codes.filter(purpose=purpose).order_by('-created').first()
    code = str(code or '').strip()
    if not row or (timezone.now() - row.created).total_seconds() > LIFETIME:
        return False
    if row.attempts >= MAX_TRIES:
        return False                      # keep the burned row: the account stays 'unverified' and can still ask for a new code
    if hmac.compare_digest(row.digest, _digest(user.id, purpose, code)):
        if consume:
            row.delete()
        return True
    row.attempts += 1
    row.save(update_fields=['attempts'])
    return False


def is_unverified(user):
    return not user.is_active and user.auth_codes.filter(purpose='verify').exists()


def email_code(user, code, purpose):
    what = 'verify your email address' if purpose == 'verify' else 'sign in'
    notifier.send_email(None, f'Your CareerTrack code to {what} is {code}. It is valid for 10 minutes. If you did not ask for it, ignore this email.',
                        'CareerTrack: your verification code' if purpose == 'verify' else 'CareerTrack: your login code', to=user.email, name=user.first_name or 'there')
