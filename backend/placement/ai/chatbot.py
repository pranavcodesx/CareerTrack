"""CareerBot: a free, offline assistant for students. It needs no API key and costs nothing to run.

How it works (no large language model):
  1. Rules recognise what the student wants (applications, interviews, deadlines, eligibility, ...) and answer from the
     LIVE database, so the answers are about this student and today's jobs.
  2. Everything else is matched against a written knowledge base (FAQ and preparation tips) with TF-IDF similarity.
  3. A mock interview mode asks questions and scores each answer on coverage of the key ideas, length and examples.
It understands English with common Hinglish words. It cannot chat about anything outside placements; it says so politely.
"""
import random
import re

from django.utils import timezone

from .. import logic, serializers as ser
from ..models import Application, Drive, Interview, Job, Setting
from . import careers, knowledge, predict, recommend, resume
from .textutil import cosine, norm, tfidf, tokens

STATUS_ORDER = ['Selected', 'Interview', 'Shortlisted', 'In Review', 'Applied', 'Rejected', 'Closed']
_faq_index = {}
FAQ_ALIASES = {
    'cv': ('resume',), 'curriculum': ('resume',), 'vitae': ('resume',),
    'freshers': ('fresher', 'graduate'), 'gd': ('group', 'discussion'),
    'ctc': ('salary', 'package'), 'cgpa': ('marks', 'percentage'),
    'kya': ('what',), 'kay': ('what',), 'kaise': ('how',), 'kasa': ('how',), 'kashi': ('how',),
    'mein': ('in',), 'madhe': ('in',), 'likhna': ('write',), 'likhu': ('write',), 'lihaya': ('write',),
    'chahiye': ('should',), 'sathi': ('for',), 'mazya': ('my',), 'majhya': ('my',),
    'mazi': ('my',), 'majhi': ('my',), 'kadhi': ('when',), 'kuthe': ('where',),
}


# ---------------------------------------------------------------- small helpers
def _first(student):
    return (student.name or 'there').split()[0]


def _card(title, sub='', href='', badge=''):
    return {'t': title, 's': sub, 'h': href, 'b': badge}


def _out(text, cards=None, chips=None, ctx=None):
    return {'text': text, 'cards': cards or [], 'chips': chips or [], 'ctx': ctx or {}}


def _has(low, *patterns):
    return any(re.search(p, low) for p in patterns)


def _open_jobs():
    return list(Job.objects.filter(approved=True, deadline__gte=timezone.localdate()).select_related('company'))


def _find_job(low, ctx, jobs=None, loose=False):
    """The job the student is talking about: by title or company words, or the one from the previous answer."""
    jobs = jobs if jobs is not None else list(Job.objects.filter(approved=True).select_related('company'))
    words = set(tokens(low))
    best, best_score = None, 0
    for j in jobs:
        t = set(tokens(j.title)) - {'engineer', 'developer'} or set(tokens(j.title))
        c = set(tokens(j.company.name))
        score = 2 * len(t & words) + 2 * len(c & words) + (3 if j.title.lower() in low else 0)
        if score > best_score:
            best, best_score = j, score
    if best and best_score >= 2:
        return best
    if (loose or _has(low, r'\b(it|its|this|that|same|the job|this job|that job)\b')) and ctx.get('job'):
        return next((j for j in jobs if j.id == ctx['job']), None)
    return None


def _find_company(low, jobs=None):
    from ..models import Company
    words = set(tokens(low))
    for c in Company.objects.all():
        if set(tokens(c.name)) & words and len(c.name) > 2:
            return c
    return None


def _days(j):
    return (j.deadline - timezone.localdate()).days


def _job_card(j, badge=''):
    d = _days(j)
    left = 'closed' if d < 0 else 'last day' if d == 0 else f'{d} day{"s" if d != 1 else ""} left'
    return _card(j.title, f'{j.company.name} · {j.location} · {j.package} · {left}', f'#/job/{j.id}', badge)


# ---------------------------------------------------------------- knowledge base search
def _faq():
    if not _faq_index:
        docs = [tokens(' '.join(e['q']) + ' ' + ' '.join(e['q']) + ' ' + e['a'][:160]) for e in knowledge.FAQ]
        _faq_index['vecs'] = tfidf(docs)
        _faq_index['docs'] = docs
    return _faq_index


def _faq_answer(student, low):
    idx = _faq()
    query = tokens(low)
    for word in query[:]:
        query.extend(FAQ_ALIASES.get(word, ()))
    query = list(dict.fromkeys(query))
    vecs = tfidf(idx['docs'] + [query])
    best, score = None, 0.0
    for e, v in zip(knowledge.FAQ, vecs[:-1]):
        s = cosine(vecs[-1], v)
        if s > score:
            best, score = e, s
    return (best, score) if best and score >= 0.2 else (None, score)


def _render_faq(student, entry):
    a = entry['a']
    if a == '__ONE_OFFER__':
        pol = Setting.get()
        a = (f'Once you are selected you can apply only to jobs that pay at least **{pol.dream_multiplier:g}x** your best offer, so seats stay open for others.'
             if pol.one_offer else 'Your placement cell currently lets you keep applying even after an offer.')
    elif a == '__INTRO__':
        a = _intro(student)
    cards = [_card(lbl, '', href) for lbl, href in entry.get('links', [])]
    return _out(a, cards, ['Mock interview', 'Resume tips', 'Common HR questions'])


def _intro(student):
    tech = [x['n'] for x in student.skills if x.get('c') != 'soft'][:4]
    proj = student.projects.first()
    parts = [f'"Good morning. I am {student.name}, a {"final year " if student.passing_year == timezone.localdate().year else ""}{student.degree or "B.E."} student in {student.department} at {student.college or "my college"}.']
    if tech:
        parts.append(f'I am comfortable with {", ".join(tech[:-1]) + " and " + tech[-1] if len(tech) > 1 else tech[0]}.')
    if proj:
        parts.append(f'One project I am proud of is {proj.name}' + (f', built with {proj.tech}' if proj.tech else '') + ', where I handled the design and implementation myself.')
    parts.append('I learn quickly, work well in a team, and I am looking for a role where I can contribute and grow. Thank you."')
    return 'Here is a self introduction drafted from your profile. Edit it into your own words and practise it aloud:\n\n' + ' '.join(parts)


# ---------------------------------------------------------------- live data answers
def _applications(student, ctx):
    apps = list(Application.objects.filter(student=student).select_related('job__company').order_by('-created'))
    if not apps:
        return _out('You have not applied to any job yet. Want me to suggest the best matches?', [], ['Recommend jobs for me', 'Why can\'t I apply?'], ctx)
    counts = {}
    for a in apps:
        counts[a.status] = counts.get(a.status, 0) + 1
    summary = ', '.join(f'{counts[s]} {s}' for s in STATUS_ORDER if s in counts)
    apps.sort(key=lambda a: (STATUS_ORDER.index(a.status) if a.status in STATUS_ORDER else 9, -a.created.timestamp()))
    cards = [_card(a.job.title, f'{a.job.company.name} · {a.status}', f'#/track/{a.id}', a.status) for a in apps[:5]]
    ctx = dict(ctx, job=apps[0].job_id)
    return _out(f'You have **{len(apps)}** application{"s" if len(apps) != 1 else ""}: {summary}.', cards, ['Next interview', 'Jobs closing soon', 'My placement chances'], ctx)


def _interviews(student, ctx):
    ivs = list(Interview.objects.filter(application__student=student, scheduled__gte=timezone.now()).select_related('application__job__company').order_by('scheduled'))
    if not ivs:
        return _out('You have no upcoming interviews right now. When a company schedules one you will get a notification. Meanwhile, you can practise with a mock interview.', [], ['Mock interview', 'My applications'], ctx)
    cards = []
    for i in ivs[:4]:
        when = timezone.localtime(i.scheduled).strftime('%a %d %b, %I:%M %p')
        cards.append(_card(f'{i.round_name}: {i.application.job.title}', f'{i.application.job.company.name} · {when} · {i.mode}' + (f' · {i.location}' if i.location else ''), '#/interviews'))
    first = ivs[0]
    delta = first.scheduled - timezone.now()
    when = 'today' if delta.days == 0 else 'tomorrow' if delta.days == 1 else f'in {delta.days} days'
    return _out(f'Your next interview is **{first.round_name}** for {first.application.job.title} at {first.application.job.company.name}, **{when}**.', cards, ['Interview day checklist', 'Mock interview', 'How to explain my project'], dict(ctx, job=first.application.job_id))


def _deadlines(student, ctx):
    today = timezone.localdate()
    applied = set(student.applications.values_list('job_id', flat=True))
    soon = [j for j in _open_jobs() if (j.deadline - today).days <= 7 and j.id not in applied]
    soon.sort(key=lambda j: j.deadline)
    if not soon:
        return _out('No jobs close in the next 7 days that you have not already applied to.', [], ['Recommend jobs for me'], ctx)
    cards = [_job_card(j, 'Eligible' if logic.eligibility(student, j)['ok'] else 'Not eligible') for j in soon[:5]]
    return _out(f'**{len(soon)}** job{"s" if len(soon) != 1 else ""} you have not applied to close within a week:', cards, ['Am I eligible for the first one?', 'Recommend jobs for me'], dict(ctx, job=soon[0].id))


def _recommend(student, ctx):
    recs = recommend.recommend(student, 3)
    if not recs:
        return _out('I could not find open jobs to recommend right now. Check back after new jobs are posted.', [], [], ctx)
    cards = [_card(r['job'].title, f'{r["job"].company.name} · {r["score"]}% match' + (' · ' + r['reasons'][0] if r['reasons'] else ''), f'#/job/{r["job"].id}', 'Eligible' if r['eligible'] else 'Not eligible') for r in recs]
    return _out('Here are your top matches right now, based on your skills, projects, marks and interests:', cards + [_card('See all AI Job Matches', '', '#/matches')], ['Am I eligible for the first one?', 'What skills should I learn?'], dict(ctx, job=recs[0]['job'].id))


def _eligibility(student, low, ctx):
    j = _find_job(low, ctx)
    if not j:
        return _out('Tell me the job or company, for example **"Am I eligible for the Data Analyst job at Infosys?"**, and I will check every rule.', [], ['Recommend jobs for me', 'Jobs closing soon'], ctx)
    e = logic.eligibility(student, j)
    ctx = dict(ctx, job=j.id)
    mine = Application.objects.filter(student=student, job=j).first()
    if mine:
        return _out(f'You have already applied to **{j.title}** at {j.company.name}. Current status: **{mine.status}**.', [_card('Track this application', '', f'#/track/{mine.id}', mine.status)], ['Next interview', 'Recommend jobs for me'], ctx)
    can_submit, blocker = logic.can_apply(student, j)
    if not can_submit:
        note = (f' You do not meet all listed criteria ({"; ".join(e["why"])}), but that alone does not block applying.'
                if not e['ok'] else '')
        return _out(f'You cannot apply to **{j.title}** at {j.company.name} right now: {blocker}{note}', [_job_card(j, 'Not eligible' if not e['ok'] else 'Eligible')], ['What skills should I learn?', 'Recommend jobs for me'], ctx)
    if e['ok']:
        return _out(f'Yes, you can apply to **{j.title}** at {j.company.name}. Your skill match is **{e["match"]}%** and you meet the listed criteria. {_days(j)} day(s) left.', [_job_card(j, 'Eligible')], ['What is the package?', 'Skills required'], ctx)
    tip = f' Skills to add: **{", ".join(e["missing"][:4])}**.' if e['missing'] else ''
    return _out(f'Yes, you can apply to **{j.title}** at {j.company.name}, even though your profile does not meet all listed criteria (skill match: **{e["match"]}%**). The recruiter and placement cell will review your application.{tip} {_days(j)} day(s) left.', [_job_card(j, 'Not eligible')], ['What skills should I learn?', 'Recommend jobs for me'], ctx)


def _job_info(student, low, ctx):
    j = _find_job(low, ctx, loose=True)
    if not j:
        co = _find_company(low)
        if co:
            open_n = Job.objects.filter(company=co, approved=True, deadline__gte=timezone.localdate()).count()
            about = (co.about or co.tagline or 'No description added yet.')[:260]
            return _out(f'**{co.name}**: {about}\nOpen roles: **{open_n}**.', [_card(f'View {co.name}', '', f'#/companies/{co.id}')], ['Recommend jobs for me'], ctx)
        return None
    ctx = dict(ctx, job=j.id)
    skills = ', '.join(j.skills) or 'not listed'
    return _out(f'**{j.title}** at {j.company.name}\n• Package: **{j.package}**\n• Location: {j.location} · {j.job_type}\n• Required skills: {skills}\n• Minimum marks: {j.min_percentage:g}% · Last date: {j.deadline:%d %b %Y}',
                [_job_card(j)], ['Am I eligible for it?', 'Jobs closing soon'], ctx)


def _readiness(student, ctx):
    p = predict.predict(student)
    line = 'You already have an offer, so this is a strength check.' if p['placed'] else f'Your placement outlook is **{p["band"]}** (about **{p["probability"]}%**).'
    parts = [line]
    if p['weaknesses']:
        parts.append('What holds you back: ' + '; '.join((w['advice'] or w['label']) for w in p['weaknesses'][:2]) + '.')
    if p['ideas']:
        parts.append(f'Biggest win: **{p["ideas"][0]["label"]}** (+{p["ideas"][0]["gain"]}%).')
    parts.append('This is an estimate from a small model, not a promise.')
    return _out('\n'.join(parts), [_card('Open Skill Gap & Readiness', '', '#/readiness')], ['What skills should I learn?', 'Analyse my resume'], ctx)


def _resume(student, ctx):
    if not student.resume:
        return _out('You have not uploaded a resume yet. Upload one in My Profile, or build one in the Resume Builder, and I can score it.', [_card('Resume Builder', '', '#/builder'), _card('My Profile', '', '#/profile')], [], ctx)
    text, pages, err = resume.extract_text(student.resume)
    if err:
        return _out(err, [_card('My Profile', '', '#/profile')], [], ctx)
    a = resume.analyze(student, text, pages, None, _open_jobs())
    tips = [t['text'] for t in a['tips'][:3]]
    body = f'Your resume scores **{a["score"]}/100** ({a["band"]}). ' + ('Top fixes:\n' + '\n'.join(f'• {t}' for t in tips) if tips else 'I found nothing major to fix.')
    return _out(body, [_card('Open Resume Analyzer', 'Full report, compare with a job', '#/resumeai')], ['Resume tips', 'My placement chances'], ctx)


def _skill_gap(student, ctx):
    g = careers.market_gap(student)
    if not g['priority']:
        return _out('Your skills already cover what the open jobs for your department ask for. Nice work!', [], ['Career paths for me'], ctx)
    names = ', '.join(f'**{p["skill"]}** ({p["jobs"]} jobs)' for p in g['priority'][:5])
    return _out(f'You cover about **{g["coverage"]}%** of the skills open jobs ask for. Learn these next: {names}.', [_card('Open Skill Gap & Readiness', 'Pick a target role for a roadmap', '#/readiness')], ['Career paths for me', 'Aptitude test practice'], ctx)


def _careers(student, ctx):
    items = careers.suggest(student, 3)
    cards = [_card(c['name'], f'{c["fit"]}% fit · {c["pay"]} · learn: {", ".join(c["missing"][:3]) or "nothing core"}', '#/careers') for c in items]
    return _out(f'Based on your skills and department, **{items[0]["name"]}** fits you best. Top roles:', cards, ['What skills should I learn?', 'Recommend jobs for me'], ctx)


def _tests(student, ctx):
    from ..models import AptitudeTest
    ts = [t for t in AptitudeTest.objects.filter(status='Published') if t.questions.exists() and (not t.departments or student.department in t.departments)]
    if not ts:
        return _out('No aptitude tests are published right now. In the meantime, ask me for aptitude preparation tips.', [], ['Aptitude preparation tips'], ctx)
    cards = [_card(t.title, f'{t.duration} min · {t.questions.count()} questions · pass {t.pass_percent}%', '#/tests') for t in ts[:4]]
    return _out(f'**{len(ts)}** aptitude test{"s" if len(ts) != 1 else ""} available for you:', cards, ['Aptitude preparation tips', 'Mock interview'], ctx)


def _drives(student, ctx):
    today = timezone.localdate()
    ds = [d for d in Drive.objects.filter(drive_date__gte=today).exclude(status='Cancelled').select_related('company')
          if not d.departments or student.department in d.departments][:4]
    if not ds:
        return _out('No upcoming campus drives are announced for your department yet.', [], ['Recommend jobs for me'], ctx)
    reg = set(student.drive_registrations.values_list('drive_id', flat=True))
    cards = [_card(f'{d.title}: {d.company.name}', f'{d.drive_date:%a %d %b}' + (f', {d.start_time}' if d.start_time else '') + (f' · {d.venue}' if d.venue else ''), '#/interviews', 'Registered' if d.id in reg else 'Open') for d in ds]
    return _out('Upcoming campus drives for you:', cards, ['Next interview'], ctx)


def _profile(student, ctx):
    d = ser.s_student(student)
    labels = {'personal': 'Personal info', 'education': 'Academic details', 'skills': 'Skills & interests', 'projects': 'Projects', 'resume': 'Resume & documents', 'prefs': 'Job preferences'}
    missing = [labels.get(k, k) for k, v in d['sec'].items() if not v]
    if not missing:
        return _out('Your profile is **100% complete**. Great job!', [], ['Recommend jobs for me', 'Analyse my resume'], ctx)
    return _out(f'Your profile is **{d["pp"]}%** complete. Still missing: {", ".join(missing)}.', [_card('Complete my profile', '', '#/profile')], ['Resume tips'], ctx)


def _offers(student, ctx):
    sel = list(Application.objects.filter(student=student, status='Selected').select_related('job__company'))
    if not sel:
        return _out('You do not have an offer yet. Keep applying and practising. Every interview is useful practice.', [], ['Mock interview', 'Recommend jobs for me'], ctx)
    cards = [_card(a.job.title, f'{a.job.company.name} · {a.job.package}', f'#/track/{a.id}', 'Selected') for a in sel]
    return _out(f'Congratulations! You are **selected** in {len(sel)} application{"s" if len(sel) != 1 else ""}.', cards, ['What to check in an offer letter'], ctx)


# ---------------------------------------------------------------- mock interview
def _mock_start(student, ctx):
    rnd = random.Random()
    hr = [dict(q, kind='hr') for q in knowledge.HR_QUESTIONS]
    first, behav = hr[0], hr[1:]
    rnd.shuffle(behav)
    qs = [first, behav[0]]
    proj = student.projects.first()
    if proj:
        qs.append({'q': f'Walk me through your project "{proj.name}". What problem does it solve and which technologies did you use?', 'points': ['problem', 'used', 'built', 'role', 'challenge', 'result', 'database', 'frontend'] + [t.strip().lower() for t in (proj.tech or '').split(',') if t.strip()][:3],
                   'hint': 'Explain the problem, your role, the tech stack, one challenge you solved and the result.', 'kind': 'project'})
    tech = knowledge.tech_for([x['n'] for x in student.skills])
    rnd.shuffle(tech)
    for t in tech:
        if len(qs) >= 5:
            break
        qs.append(dict(t, kind='tech'))
    if len(qs) < 5:
        qs.append(dict(behav[1], kind='hr'))
    mock = {'qs': qs[:5], 'i': 0, 'scores': []}
    ctx = dict(ctx, mock=mock)
    return _out(f'Let\'s practise. I will ask **{len(mock["qs"])} questions**, one by one. Answer like you would in a real interview and I will score each answer. Type **stop** any time to leave.\n\n**Question 1 of {len(mock["qs"])}:** {mock["qs"][0]["q"]}', [], ['Skip this question', 'Stop'], ctx)


def _evaluate(answer, q):
    words = re.findall(r"[A-Za-z0-9']+", answer)
    n = len(words)
    low = answer.lower()
    hits = [p for p in q['points'] if p.lower() in low]
    missing = [p for p in q['points'] if p.lower() not in low]
    cov = min(1.0, (len(hits) / max(1, len(q['points']))) / 0.7)
    length = 0.0 if n < 8 else n / 35 if n < 35 else 1.0 if n <= 170 else 0.8
    example = 1.0 if re.search(r'for example|for instance|\d|such as|when i|i built|i made|my project', low) else 0.0
    score = min(9, round(10 * (0.55 * cov + 0.3 * length + 0.15 * example)))      # nobody gets a perfect 10 from a keyword check
    notes = []
    if n < 8:
        notes.append('That was too short. Aim for 40 to 100 words with at least one example.')
    elif n < 25:
        notes.append('A bit short. Add one concrete example or number.')
    elif n > 180:
        notes.append('That is long. Keep answers under about 100 seconds.')
    if hits and score >= 6:
        notes.append(f'Good, you covered: {", ".join(hits[:3])}.')
    if missing and score < 9:
        notes.append(f'Try to also mention: {", ".join(missing[:3])}.')
    if not example and score < 9:
        notes.append('An example or a number makes an answer more believable.')
    return score, notes


def _mock_continue(student, message, ctx):
    mock = ctx['mock']
    low = message.strip().lower()
    if low in ('stop', 'quit', 'exit', 'end', 'cancel'):
        done = len(mock['scores'])
        text = 'Okay, stopped the mock interview.' + (f' You answered {done} question(s) with an average of **{sum(mock["scores"]) / done:.1f}/10**.' if done else '')
        return _out(text, [], ['Mock interview', 'Common HR questions'], {k: v for k, v in ctx.items() if k != 'mock'})
    i = mock['i']
    q = mock['qs'][i]
    skip = low in ('skip', 'skip this question', 'pass', 'next')
    if skip:
        score, notes = 0, ['Skipped. Ideal answer idea: ' + q['hint']]
    else:
        score, notes = _evaluate(message, q)
        notes.append('Idea to remember: ' + q['hint']) if score < 8 else None
    mock['scores'].append(score)
    mock['i'] = i + 1
    head = ('Skipped.' if skip else f'Score: **{score}/10**') + '\n' + '\n'.join(f'• {n}' for n in notes)
    if mock['i'] >= len(mock['qs']):
        avg = sum(mock['scores']) / len(mock['scores'])
        worst = min(range(len(mock['scores'])), key=lambda k: mock['scores'][k])
        verdict = 'Excellent, you are interview ready.' if avg >= 8 else 'Good progress. Polish the weaker answers.' if avg >= 6 else 'You need more practice. Prepare structured answers and try again.'
        ctx = {k: v for k, v in ctx.items() if k != 'mock'}
        return _out(f'{head}\n\n**Mock interview finished.** Average score **{avg:.1f}/10**. {verdict}\nWeakest answer: *{mock["qs"][worst]["q"]}*\nNote: I score coverage of key ideas, length and examples, so use this as practice, not as a final judgement.',
                    [], ['Mock interview', 'Tell me about yourself answer', 'Common HR questions'], ctx)
    nxt = mock['qs'][mock['i']]
    return _out(f'{head}\n\n**Question {mock["i"] + 1} of {len(mock["qs"])}:** {nxt["q"]}', [], ['Skip this question', 'Stop'], dict(ctx, mock=mock))


# ---------------------------------------------------------------- main entry
GREETING = r'^(hi+|hello+|hey+|hii+|namaste|namaskar|good (morning|afternoon|evening)|yo)\b'


def handle(student, message, ctx=None):
    ctx = dict(ctx or {})
    message = (message or '').strip()[:500]
    if not message:
        return _out('Type your question and I will help.', [], ['What can you do?'], ctx)
    low = message.lower()

    if ctx.get('mock'):
        return _mock_continue(student, message, ctx)

    if re.search(GREETING, low) and len(low.split()) <= 4:
        return _out(f'Hi {_first(student)}! I am **CareerBot**, your placement assistant. I know your profile, applications, interviews and open jobs. What would you like to do?',
                    [], ['My applications', 'Next interview', 'Recommend jobs for me', 'Mock interview'], ctx)
    if _has(low, r'\b(thanks|thank you|thx|dhanyavad|shukriya)\b'):
        return _out('You are welcome! Ask me anything else about your placements.', [], ['Mock interview', 'Resume tips'], ctx)
    if _has(low, r'^(bye|goodbye|see you|ok bye|tata)\b'):
        return _out('Good luck with your placements! I am here whenever you need me.', [], [], ctx)
    if _has(low, r'what can you do|help me|^help$|your features|what (do|can) you', r'\bhow can you help\b'):
        return _out('I can:\n• Show your **applications**, **interviews**, **drives** and **deadlines**\n• **Recommend jobs** and check your **eligibility** for any job\n• Tell your **placement chances**, **skill gaps** and **career paths**\n• Score your **resume**\n• Run a **mock interview** with feedback\n• Answer questions about resumes, aptitude, GD, HR rounds and offers',
                    [], ['My applications', 'Recommend jobs for me', 'Mock interview', 'Analyse my resume'], ctx)

    if _has(low,
            r'\bwho am i\b',
            r'\b(what is|what\'s|whats|tell me|do you know|can you tell me)\b.{0,24}\bmy (full )?name\b',
            r'\bmy (full )?name\??$',
            r'\b(majha|maza|mazha|majhe|majhi) (naav|nav|name) (kay|kya)\b'):
        return _out(f'Your name on your CareerTrack profile is **{student.name}**.',
                    [_card('Open My Profile', '', '#/profile')], [], ctx)

    if _has(low, r'mock interview|practi[sc]e (an )?interview|interview practi[sc]e|take my interview|interview lo|interview ghe'):
        return _mock_start(student, ctx)
    if _has(low, r'tell me about yourself|self[- ]introduction|introduce (my)?self|intro answer'):
        return _out(_intro(student), [], ['Mock interview', 'Common HR questions'], ctx)

    if _has(low, r'\beligib|can i apply|why (can.?t|cannot|am i not) .*apply|qualif(y|ied)|apply (karu|karta)') and not _has(low, r'^how (do|to)'):
        return _eligibility(student, low, ctx)
    if _has(low, r'\b(my )?(applications?|applied jobs?|application status|status of my)\b', r'\b(majhya|mazya|mazi|majhi) application', r'\bapplied (kuthe|where)'):
        return _applications(student, ctx)
    if _has(low, r'interview.*(when|next|schedule|upcoming|time|date|kadhi|kab)', r'(when|next|upcoming|kadhi|kab).*interview', r'\bmy interviews?\b') and not _has(low, r'tips|prepare|questions|checklist|carry'):
        return _interviews(student, ctx)
    if _has(low, r'deadline|closing (soon)?|last date|closes? (soon|this)|jobs? closing|expir'):
        if _find_job(low, ctx) and _has(low, r'\b(its|this|that|the)\b.*(deadline|last date)|deadline.*(for|of)'):
            return _job_info(student, low, ctx) or _deadlines(student, ctx)
        return _deadlines(student, ctx)
    if _has(low, r'recommend|suggest (me )?(some )?jobs?|best jobs?|jobs? for me|which job|job matches?|match(es)? for me|mala job'):
        return _recommend(student, ctx)
    if _has(low, r'placement chance|my chances|will i get (placed|a job)|readiness|ready for placement|probability|prediction|placed or not'):
        return _readiness(student, ctx)
    if _has(low, r'(analy[sz]e|check|score|review|rate|improve).{0,12}(my )?(resume|cv)|resume score|ats score'):
        return _resume(student, ctx)
    if _has(low, r'skill gap|skills? (should|to|do i need|i need).{0,10}learn|missing skills?|what skills|which skills|upskill'):
        return _skill_gap(student, ctx)
    if _has(low, r'career (path|option|suggestion)|which (role|career)|what role|suits me|roles? for me|what career'):
        return _careers(student, ctx)
    if _has(low, r'(available|any|list|take|attempt|my).{0,12}(aptitude )?tests?\b|aptitude tests? (here|available)|quiz') and not _has(low, r'tips|prepare|preparation|how to'):
        return _tests(student, ctx)
    if _has(low, r'(upcoming|any|campus|available|list).{0,12}drives?|drives? (for me|available|list)'):
        return _drives(student, ctx)
    if _has(low, r'profile.{0,15}(complete|status|missing|percentage)|complete my profile|what is missing|profile kitna'):
        return _profile(student, ctx)
    if _has(low, r'\b(my )?offers?\b.*(status|have|do i)|am i (selected|placed)|did i (get|receive)'):
        return _offers(student, ctx)
    if _has(low, r'\b(package|salary|ctc|lpa|location|where is|skills? (required|needed)|requirements?|experience|tell me about|details of|info (about|on))\b'):
        info = _job_info(student, low, ctx)
        if info:
            return info

    entry, score = _faq_answer(student, low)
    if entry:
        return _render_faq(student, entry)
    return _out('I am not sure about that one. I help with **placements**: your applications, interviews, jobs, eligibility, resume, skills, aptitude and interview preparation. Try one of these:',
                [], ['My applications', 'Recommend jobs for me', 'Mock interview', 'Resume tips'], ctx)
