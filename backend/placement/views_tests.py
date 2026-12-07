"""Online aptitude / technical tests: student side (take a test) and admin side (create tests, view results)."""
import datetime
import random
import re

from django.http import JsonResponse
from django.utils import timezone
from django.utils.dateparse import parse_datetime

from . import logic
from .models import DEPARTMENTS, AptitudeAttempt, AptitudeQuestion, AptitudeTest, Student
from .views import ApiError, api, need, text as clean

GRACE = datetime.timedelta(seconds=30)      # network delay allowed when a student submits right at the end
CATEGORIES = ['Aptitude', 'Technical', 'Verbal', 'Mixed']


def ms(dt):
    return int(dt.timestamp() * 1000) if dt else 0


def end_of(attempt):
    return attempt.started + datetime.timedelta(minutes=attempt.test.duration)


def window(t, now=None):
    now = now or timezone.now()
    if t.opens and now < t.opens:
        return 'upcoming'
    if t.closes and now > t.closes:
        return 'closed'
    return 'open'


def grade(attempt):
    """Score an attempt from its saved answers and close it."""
    qs = list(attempt.test.questions.all())
    neg = attempt.test.negative_marking
    score = total = 0.0
    right = wrong = skipped = 0
    sections = {}
    for q in qs:
        total += q.marks
        sec = sections.setdefault(q.section, [0.0, 0.0])
        sec[1] += q.marks
        a = attempt.answers.get(str(q.id))
        if a is None or a == '':
            skipped += 1
        elif int(a) == q.answer:
            score += q.marks; sec[0] += q.marks; right += 1
        else:
            wrong += 1
            score -= q.marks * neg; sec[0] -= q.marks * neg
    attempt.score, attempt.total = round(max(0.0, score), 2), round(total, 2)
    attempt.correct, attempt.wrong, attempt.skipped = right, wrong, skipped
    attempt.sections = {k: [round(max(0.0, v[0]), 2), round(v[1], 2)] for k, v in sections.items()}
    attempt.submitted = timezone.now()
    attempt.save()
    return attempt


def percent(a):
    return round(a.score / a.total * 100) if a.total else 0


def expire_if_needed(attempt):
    """An attempt left open past its time is graded with whatever was auto-saved."""
    if not attempt.submitted and timezone.now() > end_of(attempt) + GRACE:
        grade(attempt)
    return attempt


# ---------------------------------------------------------------- student
def s_attempt(a):
    return {'id': a.id, 'pc': percent(a), 'sc': a.score, 'tt': a.total, 'ok': a.correct, 'no': a.wrong, 'sk': a.skipped,
            'at': ms(a.started), 'done': bool(a.submitted), 'sub': ms(a.submitted),
            'passed': bool(a.submitted) and percent(a) >= a.test.pass_percent}


def s_test_row(t, student, attempts):
    qs = list(t.questions.all())
    mine = [a for a in attempts if a.test_id == t.id]
    for a in mine:
        expire_if_needed(a)
    done = [a for a in mine if a.submitted]
    running = next((a for a in mine if not a.submitted), None)
    return {'id': t.id, 'title': t.title, 'ds': t.description, 'cat': t.category, 'dur': t.duration, 'pass': t.pass_percent, 'neg': t.negative_marking,
            'nq': len(qs), 'marks': sum(q.marks for q in qs), 'sections': sorted({q.section for q in qs}), 'win': window(t),
            'opens': ms(t.opens), 'closes': ms(t.closes), 'max': t.max_attempts, 'left': max(0, t.max_attempts - len(mine)),
            'run': running.id if running else 0, 'best': max((percent(a) for a in done), default=None),
            'attempts': [s_attempt(a) for a in sorted(mine, key=lambda x: x.started, reverse=True)]}


@api('student')
def s_tests(request):
    need(request, 'GET')
    s = request.me
    attempts = list(AptitudeAttempt.objects.filter(student=s).select_related('test'))
    tests = [t for t in AptitudeTest.objects.filter(status='Published').prefetch_related('questions')
             if (not t.departments or s.department in t.departments) and t.questions.exists()]
    return JsonResponse({'items': [s_test_row(t, s, attempts) for t in tests]})


def _questions_payload(attempt):
    by_id = {q.id: q for q in attempt.test.questions.all()}
    return [{'id': q.id, 'sec': q.section, 'q': q.text, 'o': q.options, 'm': q.marks} for qid in attempt.order if (q := by_id.get(qid))]


def _running_payload(a):
    left = max(0, int((end_of(a) - timezone.now()).total_seconds()))
    t = a.test
    return {'attempt': a.id, 'test': {'id': t.id, 'title': t.title, 'dur': t.duration, 'neg': t.negative_marking, 'pass': t.pass_percent},
            'left': left, 'answers': a.answers, 'tabs': a.tab_switches, 'questions': _questions_payload(a)}


@api('student')
def s_test_start(request, pk):
    need(request, 'POST')
    s = request.me
    t = AptitudeTest.objects.filter(pk=pk, status='Published').first()
    if not t or (t.departments and s.department not in t.departments):
        raise ApiError('This test is not available.', 404)
    for a in AptitudeAttempt.objects.filter(test=t, student=s, submitted__isnull=True):
        expire_if_needed(a)
    running = AptitudeAttempt.objects.filter(test=t, student=s, submitted__isnull=True).first()
    if running:
        return JsonResponse(_running_payload(running))
    w = window(t)
    if w == 'upcoming':
        raise ApiError('This test has not opened yet.', 409)
    if w == 'closed':
        raise ApiError('This test is closed.', 409)
    qs = list(t.questions.all())
    if not qs:
        raise ApiError('This test has no questions yet.', 409)
    if AptitudeAttempt.objects.filter(test=t, student=s).count() >= t.max_attempts:
        raise ApiError('You have used all your attempts for this test.', 409)
    ids = [q.id for q in qs]
    random.shuffle(ids)
    a = AptitudeAttempt.objects.create(test=t, student=s, order=ids, total=sum(q.marks for q in qs))
    return JsonResponse(_running_payload(a))


def _my_attempt(request, pk):
    a = AptitudeAttempt.objects.select_related('test').filter(pk=pk, student=request.me).first()
    if not a:
        raise ApiError('Attempt not found.', 404)
    return a


def _clean_answers(a, raw):
    valid = {q.id: len(q.options) for q in a.test.questions.all()}
    out = {}
    for k, v in (raw or {}).items():
        try:
            qid, idx = int(k), int(v)
        except (TypeError, ValueError):
            continue
        if qid in valid and 0 <= idx < valid[qid]:
            out[str(qid)] = idx
    return out


@api('student')
def s_test_save(request, pk):
    need(request, 'POST')
    a = _my_attempt(request, pk)
    expire_if_needed(a)
    if a.submitted:
        return JsonResponse({'done': True, 'pc': percent(a)})
    a.answers = _clean_answers(a, request.data.get('answers'))
    try:
        a.tab_switches = max(a.tab_switches, min(int(request.data.get('tabs', 0)), 999))
    except (TypeError, ValueError):
        pass
    a.save(update_fields=['answers', 'tab_switches'])
    return JsonResponse({'ok': True, 'left': max(0, int((end_of(a) - timezone.now()).total_seconds()))})


@api('student')
def s_test_submit(request, pk):
    need(request, 'POST')
    a = _my_attempt(request, pk)
    if not a.submitted:
        if timezone.now() <= end_of(a) + GRACE and 'answers' in request.data:
            a.answers = _clean_answers(a, request.data.get('answers'))
        try:
            a.tab_switches = max(a.tab_switches, min(int(request.data.get('tabs', 0)), 999))
        except (TypeError, ValueError):
            pass
        grade(a)
        logic.log(f'{request.me.name} completed the test {a.test.title} ({percent(a)}%)')
    return JsonResponse({'ok': True, 'attempt': s_attempt(a)})


@api('student')
def s_test_result(request, pk):
    need(request, 'GET')
    a = _my_attempt(request, pk)
    expire_if_needed(a)
    if not a.submitted:
        raise ApiError('Submit the test to see the result.', 409)
    by_id = {q.id: q for q in a.test.questions.all()}
    review = []
    for qid in a.order:
        q = by_id.get(qid)
        if q:
            chosen = a.answers.get(str(q.id))
            review.append({'id': q.id, 'sec': q.section, 'q': q.text, 'o': q.options, 'you': chosen, 'ans': q.answer, 'ex': q.explanation, 'm': q.marks})
    others = [percent(x) for x in AptitudeAttempt.objects.filter(test=a.test, submitted__isnull=False).exclude(pk=a.pk)]
    mine = percent(a)
    return JsonResponse({
        'attempt': s_attempt(a), 'test': {'id': a.test.id, 'title': a.test.title, 'pass': a.test.pass_percent, 'neg': a.test.negative_marking, 'dur': a.test.duration},
        'time': int((a.submitted - a.started).total_seconds()), 'tabs': a.tab_switches,
        'sections': [{'n': k, 'sc': v[0], 'tt': v[1], 'pc': round(v[0] / v[1] * 100) if v[1] else 0} for k, v in a.sections.items()],
        'better_than': round(sum(1 for x in others if x < mine) / len(others) * 100) if others else None, 'taken_by': len(others) + 1, 'review': review})


# ---------------------------------------------------------------- admin
def a_test_row(t):
    done = [a for a in t.attempts.all() if a.submitted]
    pcs = [percent(a) for a in done]
    return {'id': t.id, 'title': t.title, 'ds': t.description, 'cat': t.category, 'dur': t.duration, 'pass': t.pass_percent, 'neg': t.negative_marking,
            'max': t.max_attempts, 'd': t.departments, 'st': t.status, 'opens': ms(t.opens), 'closes': ms(t.closes), 'nq': t.questions.count(),
            'marks': sum(q.marks for q in t.questions.all()), 'att': len(done), 'avg': round(sum(pcs) / len(pcs)) if pcs else None,
            'rate': round(sum(1 for p in pcs if p >= t.pass_percent) / len(pcs) * 100) if pcs else None, 'win': window(t)}


def a_question(q):
    return {'id': q.id, 'sec': q.section, 'q': q.text, 'o': q.options, 'ans': q.answer, 'ex': q.explanation, 'm': q.marks}


def _dt(v, label):
    v = clean(v, 40)
    if not v:
        return None
    d = parse_datetime(v)
    if not d:
        raise ApiError(f'{label} is not a valid date and time.')
    return timezone.make_aware(d) if timezone.is_naive(d) else d


def _test_fields(t, data):
    title = clean(data.get('t'), 140)
    if not title:
        raise ApiError('Enter the test title.')
    try:
        dur, pas, mx = int(data.get('dur', 30)), int(data.get('pass', 40)), int(data.get('max', 1))
        neg = float(data.get('neg', 0))
    except (TypeError, ValueError):
        raise ApiError('Duration, pass mark, attempts and negative marking must be numbers.')
    if not 1 <= dur <= 240: raise ApiError('Duration must be between 1 and 240 minutes.')
    if not 0 <= pas <= 100: raise ApiError('Pass mark must be between 0 and 100.')
    if not 1 <= mx <= 10: raise ApiError('Attempts must be between 1 and 10.')
    if not 0 <= neg <= 1: raise ApiError('Negative marking must be between 0 and 1 (for example 0.25).')
    opens, closes = _dt(data.get('opens'), 'Opening time'), _dt(data.get('closes'), 'Closing time')
    if opens and closes and closes <= opens:
        raise ApiError('The closing time must be after the opening time.')
    t.title, t.description = title, clean(data.get('ds'), 800)
    t.category = data.get('cat') if data.get('cat') in CATEGORIES else 'Aptitude'
    t.duration, t.pass_percent, t.max_attempts, t.negative_marking = dur, pas, mx, neg
    t.departments = [x for x in data.get('d', []) if x in DEPARTMENTS]
    t.status = 'Published' if data.get('st') == 'Published' else 'Draft'
    t.opens, t.closes = opens, closes
    if t.status == 'Published' and t.pk and not t.questions.exists():
        raise ApiError('Add at least one question before publishing.')
    t.save()


@api('admin')
def a_tests(request):
    if request.method == 'POST':
        t = AptitudeTest()
        _test_fields(t, request.data)
        logic.log(f'Test created: {t.title}')
        return JsonResponse({'ok': True, 'id': t.id})
    need(request, 'GET')
    return JsonResponse({'items': [a_test_row(t) for t in AptitudeTest.objects.prefetch_related('questions', 'attempts')]})


@api('admin')
def a_test(request, pk):
    t = AptitudeTest.objects.filter(pk=pk).first()
    if not t:
        raise ApiError('Test not found.', 404)
    if request.method == 'DELETE':
        logic.log(f'Test deleted: {t.title}')
        t.delete()
        return JsonResponse({'ok': True})
    if request.method == 'PUT':
        _test_fields(t, request.data)
        return JsonResponse({'ok': True})
    need(request, 'GET')
    qs = list(t.questions.all())
    per_q = {q.id: [0, 0] for q in qs}
    right_of = {q.id: q.answer for q in qs}
    attempts = []
    for a in t.attempts.select_related('student__user'):
        expire_if_needed(a)
        if a.submitted:
            for qid, idx in a.answers.items():
                row = per_q.get(int(qid))
                if row is not None:
                    row[1] += 1
                    row[0] += right_of[int(qid)] == idx
        attempts.append({'id': a.id, 's': a.student_id, 'n': a.student.name, 'd': a.student.department, 'e': a.student.user.email,
                         'pc': percent(a), 'sc': a.score, 'tt': a.total, 'ok': a.correct, 'no': a.wrong, 'sk': a.skipped, 'tabs': a.tab_switches,
                         'at': ms(a.started), 'time': int((a.submitted - a.started).total_seconds()) if a.submitted else None, 'done': bool(a.submitted),
                         'passed': bool(a.submitted) and percent(a) >= t.pass_percent})
    questions = [dict(a_question(q), acc=round(per_q[q.id][0] / per_q[q.id][1] * 100) if per_q[q.id][1] else None, seen=per_q[q.id][1]) for q in qs]
    return JsonResponse({'test': a_test_row(t), 'questions': questions, 'attempts': attempts})


def _question_fields(q, data):
    text = clean(data.get('q'), 1200)
    options = [clean(o, 300) for o in data.get('o', []) if clean(o, 300)]
    if not text:
        raise ApiError('Enter the question.')
    if not 2 <= len(options) <= 6:
        raise ApiError('Give between 2 and 6 answer options.')
    try:
        ans = int(data.get('ans'))
    except (TypeError, ValueError):
        raise ApiError('Select the correct answer.')
    if not 0 <= ans < len(options):
        raise ApiError('The correct answer must be one of the options.')
    try:
        marks = float(data.get('m', 1))
    except (TypeError, ValueError):
        raise ApiError('Marks must be a number.')
    if not 0 < marks <= 10:
        raise ApiError('Marks must be between 0 and 10.')
    q.text, q.options, q.answer, q.marks = text, options, ans, marks
    q.section, q.explanation = clean(data.get('sec'), 30) or 'General', clean(data.get('ex'), 600)
    q.save()


def parse_bulk(raw):
    """One question per line:  Section | Question | A | B | C | D | correct letter | optional explanation"""
    rows, errors = [], []
    for n, line in enumerate((raw or '').splitlines(), 1):
        if not line.strip():
            continue
        parts = [p.strip() for p in line.split('|')]
        if len(parts) < 5:
            errors.append(f'Line {n}: expected Section | Question | options... | correct letter'); continue
        # the correct letter is the first short A-F token after at least two options
        idx = next((i for i in range(4, len(parts)) if re.fullmatch(r'[A-Fa-f]', parts[i])), None)
        if idx is None:
            errors.append(f'Line {n}: the correct answer letter (A, B, C...) is missing'); continue
        opts = parts[2:idx]
        letter = ord(parts[idx].upper()) - 65
        if len(opts) < 2 or letter >= len(opts):
            errors.append(f'Line {n}: the correct letter does not match the options'); continue
        rows.append({'sec': parts[0], 'q': parts[1], 'o': opts, 'ans': letter, 'ex': ' | '.join(parts[idx + 1:]), 'm': 1})
    return rows, errors


@api('admin')
def a_test_questions(request, pk):
    need(request, 'POST')
    t = AptitudeTest.objects.filter(pk=pk).first()
    if not t:
        raise ApiError('Test not found.', 404)
    order = t.questions.count()
    if 'bulk' in request.data:
        rows, errors = parse_bulk(request.data.get('bulk'))
        if not rows and errors:
            raise ApiError(errors[0])
        for r in rows:
            q = AptitudeQuestion(test=t, order=order)
            _question_fields(q, r)
            order += 1
        return JsonResponse({'ok': True, 'added': len(rows), 'errors': errors})
    q = AptitudeQuestion(test=t, order=order)
    _question_fields(q, request.data)
    return JsonResponse({'ok': True, 'id': q.id, 'added': 1})


@api('admin')
def a_question_one(request, pk):
    q = AptitudeQuestion.objects.filter(pk=pk).first()
    if not q:
        raise ApiError('Question not found.', 404)
    if request.method == 'DELETE':
        if q.test.status == 'Published' and q.test.questions.count() <= 1:
            raise ApiError('A published test needs at least one question. Unpublish it first.', 409)
        q.delete()
    else:
        need(request, 'PUT')
        _question_fields(q, request.data)
    return JsonResponse({'ok': True})
