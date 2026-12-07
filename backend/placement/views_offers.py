"""Offer letters: the admin or the recruiter attaches a PDF to a Selected application, the student downloads it and
accepts or declines. Files live in media/offers/ with random names and are only served through these endpoints."""
import uuid

from django.http import FileResponse, JsonResponse
from django.utils import timezone

from . import logic
from .models import Application
from .views import ApiError, api, need, opt_date, text, upload


def _application(pk, **filters):
    a = Application.objects.filter(pk=pk, **filters).select_related('student__user', 'job__company').first()
    if not a:
        raise ApiError('Application not found.', 404)
    return a


def _attach(request, a, by):
    if a.status != 'Selected':
        raise ApiError('An offer letter can only be added to a Selected application.', 409)
    if a.offer_response:
        raise ApiError(f'The student has already {a.offer_response.lower()} this offer, so the letter can no longer be changed.', 409)
    f, _ = upload(request, ('pdf',), 5, 'Offer letter')
    if f.read(5) != b'%PDF-':
        raise ApiError('That file is not a valid PDF.')
    f.seek(0)
    joining = opt_date(request.POST.get('joining'), 'Joining date')
    if a.offer_letter:
        a.offer_letter.delete(save=False)
    a.offer_letter.save(f'{uuid.uuid4().hex}.pdf', f, save=False)
    a.offer_name = f.name[:200]
    a.offer_joining, a.offer_note = joining, text(request.POST.get('note'), 500)
    a.offer_by, a.offer_at = by, timezone.now()
    a.save()
    logic.notify(a.student, f'Your offer letter for {a.job.title} at {a.job.company.name} is ready. Open My Offers to view it and respond.')
    logic.log(f'Offer letter added for {a.student.name}: {a.job.title} at {a.job.company.name}')


def _remove(a):
    if a.offer_response:
        raise ApiError('The student has already responded to this offer, so the letter cannot be removed.', 409)
    if a.offer_letter:
        a.offer_letter.delete(save=False)
    a.offer_letter, a.offer_name, a.offer_joining, a.offer_note, a.offer_by, a.offer_at = '', '', None, '', '', None
    a.save()
    logic.log(f'Offer letter removed for {a.student.name}: {a.job.title}')


def _file(a):
    if not a.offer_letter:
        raise ApiError('No offer letter has been added yet.', 404)
    try:
        return FileResponse(a.offer_letter.open('rb'), as_attachment=True, filename=(a.offer_name or 'offer-letter.pdf'), content_type='application/pdf')
    except FileNotFoundError:
        raise ApiError('The offer letter file is missing on the server. Ask the placement cell to upload it again.', 404)


@api('admin')
def a_offer(request, pk):
    a = _application(pk)
    if request.method == 'DELETE':
        _remove(a)
    else:
        need(request, 'POST')
        _attach(request, a, 'Placement cell')
    return JsonResponse({'ok': True})


@api('admin')
def a_offer_file(request, pk):
    need(request, 'GET')
    return _file(_application(pk))


@api('recruiter')
def r_offer(request, pk):
    a = _application(pk, job__company_id=request.rec.company_id)
    if request.method == 'DELETE':
        _remove(a)
    else:
        need(request, 'POST')
        _attach(request, a, f'{request.rec.name} ({a.job.company.name})')
    return JsonResponse({'ok': True})


@api('recruiter')
def r_offer_file(request, pk):
    need(request, 'GET')
    return _file(_application(pk, job__company_id=request.rec.company_id))


@api('student')
def s_offer_file(request, pk):
    need(request, 'GET')
    return _file(_application(pk, student=request.me))


@api('student')
def s_offer_response(request, pk):
    need(request, 'POST')
    a = _application(pk, student=request.me)
    resp = request.data.get('response')
    if resp not in ('Accepted', 'Declined'):
        raise ApiError('Choose Accept or Decline.')
    if not a.offer_letter or a.status != 'Selected':
        raise ApiError('There is no offer letter to respond to yet.', 409)
    if a.offer_response:
        raise ApiError(f'You already {a.offer_response.lower()} this offer.', 409)
    a.offer_response, a.offer_response_at = resp, timezone.now()
    a.save(update_fields=['offer_response', 'offer_response_at'])
    logic.log(f'{a.student.name} {resp.lower()} the offer for {a.job.title} at {a.job.company.name}')
    return JsonResponse({'ok': True, 'response': resp})
