"""Resume analysis: reads the uploaded PDF / DOCX, finds sections, contact details, skills and measurable
achievements, scores it for ATS (applicant tracking systems) and gives concrete fixes. Rule based, no API key."""
import re
import zipfile
from xml.etree import ElementTree

from ..models import Job
from .textutil import KNOWN_SKILLS, ALIASES, cosine, norm, tfidf, tokens

SECTIONS = {
    'summary': r'(professional\s+)?(summary|objective|profile|about\s+me)',
    'education': r'education|academic(s| qualifications?| background)?',
    'experience': r'(work\s+|professional\s+)?experience|internships?|employment',
    'projects': r'(academic\s+|personal\s+)?projects?',
    'skills': r'(technical\s+|key\s+|core\s+)?skills?|technologies|tech\s+stack',
    'certifications': r'certifications?|certificates?|courses?|licen[sc]es?',
    'achievements': r'achievements?|awards?|honou?rs|accomplishments|extra[\s-]?curriculars?|activities',
}
ACTION_VERBS = set('''built developed designed implemented led created optimized optimised analyzed analysed deployed automated managed reduced improved
integrated tested launched engineered architected delivered collaborated organized organised presented researched trained wrote maintained migrated
debugged configured coordinated increased achieved established simulated fabricated modelled modeled'''.split())
AMBIGUOUS = {'c', 'r', 'go'}


def extract_text(field):
    """Returns (text, pages, error). `field` is a Django FileField value."""
    name = (getattr(field, 'name', '') or '').lower()
    try:
        with field.open('rb') as fh:
            if name.endswith('.pdf'):
                from pypdf import PdfReader
                reader = PdfReader(fh)
                text = '\n'.join((p.extract_text() or '') for p in reader.pages)
                return text, len(reader.pages), '' if text.strip() else 'No readable text found. The PDF may be a scanned image, and ATS systems cannot read it either.'
            if name.endswith('.docx'):
                with zipfile.ZipFile(fh) as z:
                    root = ElementTree.fromstring(z.read('word/document.xml'))
                ns = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
                paras = [''.join(t.text or '' for t in p.iter(ns + 't')) for p in root.iter(ns + 'p')]
                text = '\n'.join(paras)
                return text, 0, '' if text.strip() else 'No readable text found in this document.'
            if name.endswith('.txt'):
                return fh.read().decode('utf-8', 'ignore'), 0, ''
    except FileNotFoundError:
        return '', 0, 'Your resume file could not be found on the server. Please upload it again in My Profile.'
    except Exception as exc:                                    # corrupt / encrypted / unexpected file
        return '', 0, f'Could not read this file ({exc.__class__.__name__}). Upload a text-based PDF or a DOCX.'
    return '', 0, 'Old .doc files cannot be analysed. Please upload a PDF or DOCX.'


def _heading_positions(lines):
    found = {}
    for i, raw in enumerate(lines):
        line = raw.strip().strip(':').strip()
        if not line or len(line) > 40:
            continue
        for key, pat in SECTIONS.items():
            if key not in found and re.fullmatch(pat, line, re.I):
                found[key] = i
    return found


def _skills_segment(lines, headings):
    if 'skills' not in headings:
        return ''
    start = headings['skills'] + 1
    ends = [v for v in headings.values() if v > start]
    return '\n'.join(lines[start:(min(ends) if ends else len(lines))])


def _find_skills(text, extra, segment):
    low = text.lower()
    seg = segment.lower()
    found = []
    vocab = {norm(s) for s in KNOWN_SKILLS} | {norm(s) for s in extra if s}
    for sk in sorted(vocab):
        pat = r'(?<![a-z0-9+#.])' + re.escape(sk) + r'(?![a-z0-9+#])'
        if re.search(pat, seg if sk in AMBIGUOUS else low):
            found.append(sk)
    for alias, target in ALIASES.items():
        if target in vocab and target not in found and len(alias) > 2 and re.search(r'(?<![a-z0-9+#.])' + re.escape(alias) + r'(?![a-z0-9+#])', low):
            found.append(target)
    return found


def analyze(student, text, pages=0, job=None, open_jobs=None):
    lines = [l for l in text.splitlines() if l.strip()]
    words = re.findall(r"[A-Za-z][A-Za-z+#.'-]*", text)
    n_words = len(words)
    heads = _heading_positions(lines)
    seg = _skills_segment(lines, heads)

    email = bool(re.search(r'[\w.+-]+@[\w-]+\.[\w.-]+', text))
    phone = bool(re.search(r'(\+?\d[\d\s().-]{8,}\d)', text))
    linkedin = bool(re.search(r'linkedin\.com', text, re.I))
    github = bool(re.search(r'github\.com', text, re.I))

    extra = [x['n'] for x in student.skills] + [k for j in (open_jobs or []) for k in j.skills]
    found = _find_skills(text, extra, seg)
    profile = {norm(x['n']) for x in student.skills}
    in_profile_not_resume = sorted(s for s in profile if s not in found and s not in {norm(x) for x in ALIASES})[:8]
    in_resume_not_profile = [s for s in found if s not in profile and s not in {'communication', 'teamwork'}][:8]

    verbs = [w.lower() for w in words if w.lower() in ACTION_VERBS]
    metrics = len(re.findall(r'\d+(\.\d+)?\s?(%|\+|k\b|x\b|lpa|users|students|customers|records|requests|hours|days|projects|members|teams?)', text, re.I))
    first_person = len(re.findall(r'\b(I|my|me)\b', text))
    long_lines = sum(1 for l in lines if len(l) > 230)

    target = None
    if job:
        need = [norm(k) for k in job.skills]
        low = text.lower()
        have = [k for k in need if re.search(r'(?<![a-z0-9+#.])' + re.escape(k) + r'(?![a-z0-9+#])', low)]
        vecs = tfidf([tokens(text), tokens(' '.join([job.title, job.title, job.description, ' '.join(job.skills) * 2]))])
        target = {'job': job.id, 'title': job.title, 'company': job.company.name, 'skills_found': have,
                  'skills_missing': [k for k in need if k not in have], 'coverage': round(len(have) / len(need) * 100) if need else 100,
                  'similarity': round(min(1.0, cosine(vecs[0], vecs[1]) * 2.2) * 100)}
    missing_market = []
    if open_jobs:
        demand = {}
        for j in open_jobs:
            if student.department in j.departments:
                for k in j.skills:
                    demand[norm(k)] = demand.get(norm(k), 0) + 1
        missing_market = [k for k, _ in sorted(demand.items(), key=lambda kv: -kv[1]) if k not in found][:6]

    # ---- scoring (100)
    contact = 5 * email + 5 * phone + 3 * linkedin + 2 * github
    sec = sum(w for k, w in (('education', 6), ('skills', 6), ('projects', 6), ('experience', 4), ('certifications', 3)) if k in heads)
    length_pts = 5 if 250 <= n_words <= 750 else 3 if 150 <= n_words < 250 or 750 < n_words <= 1000 else 1
    content = min(len(verbs), 8) / 8 * 10 + min(metrics, 4) / 4 * 10 + length_pts
    kw = min(len(found), 12) / 12 * 15 + (target['coverage'] / 100 * 10 if target else min(1.0, 1 - len(missing_market) / 8) * 10 if open_jobs else 5)
    fmt = 10 - (3 if first_person > 3 else 0) - (3 if long_lines > 3 else 0) - (2 if pages > 2 else 0) - (2 if n_words < 150 else 0)
    score = round(contact + sec + content + kw + max(0, fmt))

    tips = []
    add = lambda level, msg: tips.append({'level': level, 'text': msg})
    if not email: add('high', 'Add your email address at the top. Recruiters and ATS software look for it first.')
    if not phone: add('high', 'Add a phone number at the top of the resume.')
    for key, label in (('education', 'Education'), ('skills', 'Skills'), ('projects', 'Projects')):
        if key not in heads: add('high', f'Add a clear "{label}" heading. ATS software uses headings to sort your resume.')
    if not github and not linkedin: add('medium', 'Add your GitHub and LinkedIn links so recruiters can see your work.')
    elif not github: add('tip', 'Add your GitHub link next to your projects.')
    if len(verbs) < 5: add('medium', 'Start your bullet points with strong action verbs such as Built, Designed, Implemented or Automated.')
    if metrics < 3: add('medium', 'Add numbers to your achievements, for example "reduced load time by 40%" or "used by 200 students".')
    if n_words < 200: add('medium', f'The resume is short ({n_words} words). Describe your projects and what you built in 2 to 3 lines each.')
    if n_words > 800 or pages > 2: add('medium', 'Keep a fresher resume to one page. Remove older or less relevant details.')
    if first_person > 3: add('tip', 'Avoid "I" and "my". Write bullet points that start with a verb instead.')
    if long_lines > 3: add('tip', 'Break long paragraphs into short bullet points of one or two lines.')
    if len(found) < 6: add('medium', 'Only a few skills were detected. List your technical skills clearly in a Skills section.')
    if in_profile_not_resume: add('medium', 'These skills are on your profile but not on your resume: ' + ', '.join(in_profile_not_resume[:5]) + '.')
    if in_resume_not_profile: add('tip', 'Your resume mentions skills missing from your profile: ' + ', '.join(in_resume_not_profile[:5]) + '. Add them to improve job matching.')
    if target and target['skills_missing']: add('high', f'For {target["title"]}, add these keywords if you have them: ' + ', '.join(target['skills_missing'][:6]) + '.')
    elif missing_market: add('tip', 'Open jobs for your department often ask for: ' + ', '.join(missing_market[:5]) + '. Add the ones you know.')
    order = {'high': 0, 'medium': 1, 'tip': 2}
    tips.sort(key=lambda t: order[t['level']])

    return {
        'score': score, 'band': 'Excellent' if score >= 80 else 'Good' if score >= 65 else 'Needs work' if score >= 45 else 'Weak',
        'breakdown': [{'k': 'Contact details', 'v': contact, 'max': 15}, {'k': 'Sections', 'v': sec, 'max': 25},
                      {'k': 'Content quality', 'v': round(content), 'max': 25}, {'k': 'Keywords & skills', 'v': round(kw), 'max': 25},
                      {'k': 'Formatting', 'v': max(0, fmt), 'max': 10}],
        'stats': {'words': n_words, 'pages': pages, 'action_verbs': len(verbs), 'metrics': metrics, 'skills': len(found)},
        'sections': {k: (k in heads) for k in SECTIONS}, 'contact': {'email': email, 'phone': phone, 'linkedin': linkedin, 'github': github},
        'skills_found': found[:30], 'profile_gap': in_profile_not_resume, 'resume_gap': in_resume_not_profile,
        'target': target, 'market_missing': missing_market, 'tips': tips[:10],
    }
