"""API for the AI features (student side). Business logic lives in placement/ai/."""
from django.http import JsonResponse
from django.utils import timezone

from .ai import careers, chatbot, predict, recommend, resume
from .models import Job
from .views import ApiError, api, need


def _open_jobs():
    return list(Job.objects.filter(approved=True, deadline__gte=timezone.localdate()).select_related('company'))


@api('student')
def s_recommendations(request):
    need(request, 'GET')
    try:
        limit = max(1, min(30, int(request.GET.get('limit', 10))))
    except ValueError:
        limit = 10
    items = recommend.recommend(request.me, limit, include_applied=request.GET.get('applied') == '1')
    return JsonResponse({'items': [{
        'job': x['job'].id, 'score': x['score'], 'eligible': x['eligible'], 'missing': x['missing'], 'blockers': x['blockers'],
        'reasons': x['reasons'], 'parts': x['parts'], 'applied': x['applied'], 'saved': x['saved'], 'days': x['days']} for x in items],
        'weights': recommend.WEIGHTS})


@api('student')
def s_prediction(request):
    need(request, 'GET')
    return JsonResponse(predict.predict(request.me))


@api('student')
def s_resume_analysis(request):
    need(request, 'POST', 'GET')
    s = request.me
    if not s.resume:
        raise ApiError('Upload your resume in My Profile first, then run the analysis.', 409)
    job = None
    jid = request.data.get('job_id') or request.GET.get('job_id')
    if jid:
        job = Job.objects.filter(pk=jid, approved=True).select_related('company').first()
        if not job:
            raise ApiError('That job was not found.', 404)
    text, pages, err = resume.extract_text(s.resume)
    if err:
        raise ApiError(err, 422)
    result = resume.analyze(s, text, pages, job, _open_jobs())
    result['file'] = s.resume_name or s.resume.name.rsplit('/', 1)[-1]
    return JsonResponse(result)


@api('student')
def s_careers(request):
    need(request, 'GET')
    return JsonResponse({'items': careers.suggest(request.me, 6)})


@api('student')
def s_skill_market(request):
    need(request, 'GET')
    return JsonResponse(careers.market_gap(request.me, request.GET.get('role') or None))


@api('admin')
def a_analytics(request):
    need(request, 'GET')
    from .ai import analytics
    return JsonResponse(analytics.build())


@api('student')
def s_chat(request):
    need(request, 'POST')
    message = str(request.data.get('message') or '')
    ctx = request.data.get('ctx') if isinstance(request.data.get('ctx'), dict) else {}
    return JsonResponse(chatbot.handle(request.me, message, ctx))
