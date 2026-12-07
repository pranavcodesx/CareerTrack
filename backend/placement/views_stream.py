"""Live notifications for students. The browser opens a Server-Sent Events stream (one-way push from the server) and
shows new notifications the moment they are created. If the stream is not available (for example behind a proxy that
buffers responses) the browser falls back to polling `poll` every 20 seconds, so nothing is ever missed."""
import json
import secrets
import time

from django.core.cache import cache
from django.db import close_old_connections
from django.http import HttpResponse, JsonResponse, StreamingHttpResponse

from . import serializers as ser
from .models import Notification
from .views import api, need

TOKEN_SECONDS = 120          # the stream URL carries a short-lived token because EventSource cannot send a login header
MAX_SECONDS = 240            # the server closes the stream after this long and the browser reconnects with a new token
POLL_EVERY = 2


def note_json(n):
    return {'id': n.id, 't': n.text, 'k': n.kind, 'tm': ser.ms(n.created), 'rd': int(n.read)}


@api('student')
def s_stream_token(request):
    need(request, 'POST')
    token = secrets.token_urlsafe(24)
    cache.set(f'stream:{token}', request.me.id, TOKEN_SECONDS)
    last = Notification.objects.filter(student=request.me).order_by('-id').values_list('id', flat=True).first() or 0
    return JsonResponse({'token': token, 'last': last})


@api('student')
def s_poll(request):
    need(request, 'GET')
    try:
        after = int(request.GET.get('after', 0))
    except ValueError:
        after = 0
    qs = Notification.objects.filter(student=request.me, id__gt=after).order_by('id')[:50]
    return JsonResponse({'items': [note_json(n) for n in qs], 'unread': Notification.objects.filter(student=request.me, read=False).count()})


def stream(request):
    sid = cache.get(f"stream:{request.GET.get('t', '')}")
    if not sid:
        return HttpResponse('Stream token expired.', status=401)
    try:
        last = int(request.GET.get('after') or request.headers.get('Last-Event-ID') or 0)
    except ValueError:
        last = 0
    if not last:
        last = Notification.objects.filter(student_id=sid).order_by('-id').values_list('id', flat=True).first() or 0

    def events():
        nonlocal last
        started = time.time()
        yield 'retry: 3000\n\n'
        quiet = 0
        while time.time() - started < MAX_SECONDS:
            close_old_connections()
            fresh = list(Notification.objects.filter(student_id=sid, id__gt=last).order_by('id')[:20])
            for n in fresh:
                last = n.id
                yield f'id: {n.id}\nevent: notify\ndata: {json.dumps(note_json(n))}\n\n'
            quiet = 0 if fresh else quiet + POLL_EVERY
            if quiet >= 15:
                yield ': ping\n\n'
                quiet = 0
            time.sleep(POLL_EVERY)
        yield 'event: bye\ndata: {}\n\n'

    resp = StreamingHttpResponse(events(), content_type='text/event-stream')
    resp['Cache-Control'] = 'no-cache'
    resp['X-Accel-Buffering'] = 'no'
    return resp
