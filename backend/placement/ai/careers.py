"""Personalised career suggestions and the market-based skill gap."""
from django.utils import timezone

from ..models import CareerResource, Job
from .textutil import clamp, norm, tokens

ROLES = [
    {'id': 'fullstack', 'name': 'Full Stack Developer', 'area': 'Web Development', 'depts': ['Computer Engineering', 'IT'],
     'core': ['html', 'css', 'javascript', 'react', 'node.js', 'mongodb', 'git'], 'bonus': ['typescript', 'express', 'mysql', 'rest api', 'docker'],
     'kw': ['full stack', 'fullstack', 'web developer', 'software developer', 'mern'], 'pay': '4 - 12 LPA',
     'about': 'Build both the screens users see and the servers behind them.',
     'steps': ['Build 2 complete web apps with login and a database', 'Learn one framework deeply (React or Django) and REST APIs', 'Deploy a project online and put the link on your resume']},
    {'id': 'backend', 'name': 'Backend Developer', 'area': 'IT & Software', 'depts': ['Computer Engineering', 'IT'],
     'core': ['python', 'java', 'sql', 'rest api', 'git', 'data structures'], 'bonus': ['django', 'spring boot', 'docker', 'postgresql', 'system design', 'redis'],
     'kw': ['backend', 'back end', 'java developer', 'python developer', 'software engineer', 'software developer'], 'pay': '4 - 14 LPA',
     'about': 'Design the APIs, databases and business logic that power applications.',
     'steps': ['Master one language plus data structures and algorithms', 'Build a REST API with authentication and a SQL database', 'Learn Docker basics and write unit tests']},
    {'id': 'frontend', 'name': 'Frontend Developer', 'area': 'Web Development', 'depts': ['Computer Engineering', 'IT'],
     'core': ['html', 'css', 'javascript', 'react', 'git'], 'bonus': ['typescript', 'tailwind', 'figma', 'next.js', 'ui/ux'],
     'kw': ['frontend', 'front end', 'ui developer', 'react developer', 'web developer'], 'pay': '3.5 - 10 LPA',
     'about': 'Turn designs into fast, accessible and beautiful interfaces.',
     'steps': ['Build 3 responsive pages from real designs', 'Learn React with state management and API calls', 'Practise accessibility and performance, then publish a portfolio']},
    {'id': 'data-analyst', 'name': 'Data Analyst', 'area': 'Data Science', 'depts': ['Computer Engineering', 'IT', 'Electronics', 'Mechanical', 'Civil'],
     'core': ['sql', 'excel', 'python', 'data analysis', 'data visualization', 'statistics'], 'bonus': ['power bi', 'tableau', 'pandas', 'numpy'],
     'kw': ['data analyst', 'business analyst', 'analytics', 'bi developer'], 'pay': '3.5 - 9 LPA',
     'about': 'Turn raw data into clear answers and dashboards for decisions.',
     'steps': ['Get strong at SQL joins and aggregations', 'Learn pandas and build 2 analyses on public datasets', 'Create a Power BI or Tableau dashboard and explain its insights']},
    {'id': 'ml-engineer', 'name': 'Machine Learning Engineer', 'area': 'Data Science', 'depts': ['Computer Engineering', 'IT', 'Electronics'],
     'core': ['python', 'machine learning', 'statistics', 'pandas', 'numpy', 'scikit-learn'], 'bonus': ['deep learning', 'tensorflow', 'pytorch', 'natural language processing', 'computer vision'],
     'kw': ['machine learning', 'ml engineer', 'data scientist', 'ai engineer', 'artificial intelligence'], 'pay': '5 - 16 LPA',
     'about': 'Train and ship models that learn from data.',
     'steps': ['Finish a machine learning course and implement basic algorithms', 'Complete 2 end-to-end projects from data cleaning to a deployed model', 'Learn a deep learning library and write up your results']},
    {'id': 'devops', 'name': 'Cloud & DevOps Engineer', 'area': 'Cloud & DevOps', 'depts': ['Computer Engineering', 'IT', 'Electronics'],
     'core': ['linux', 'git', 'docker', 'aws', 'networking', 'ci/cd'], 'bonus': ['kubernetes', 'terraform', 'jenkins', 'python', 'azure'],
     'kw': ['devops', 'cloud', 'site reliability', 'sre', 'infrastructure'], 'pay': '4.5 - 14 LPA',
     'about': 'Automate how software is built, deployed and kept running in the cloud.',
     'steps': ['Get comfortable with Linux commands and networking basics', 'Containerise an app with Docker and set up a CI pipeline', 'Deploy it on AWS or Azure and earn a fundamentals certification']},
    {'id': 'qa', 'name': 'QA / Test Engineer', 'area': 'IT & Software', 'depts': ['Computer Engineering', 'IT', 'Electronics'],
     'core': ['manual testing', 'sql', 'jira', 'agile', 'postman'], 'bonus': ['selenium', 'automation testing', 'java', 'python', 'junit'],
     'kw': ['qa', 'test engineer', 'quality', 'tester', 'sdet'], 'pay': '3 - 8 LPA',
     'about': 'Find problems before users do, by testing manually and with automation.',
     'steps': ['Learn test case design and bug reporting', 'Practise API testing with Postman', 'Learn Selenium with Java or Python and automate a real website']},
    {'id': 'mobile', 'name': 'Mobile App Developer', 'area': 'IT & Software', 'depts': ['Computer Engineering', 'IT'],
     'core': ['flutter', 'dart', 'rest api', 'git'], 'bonus': ['android', 'kotlin', 'react native', 'firebase', 'figma'],
     'kw': ['mobile', 'android', 'flutter', 'app developer', 'ios'], 'pay': '4 - 12 LPA',
     'about': 'Build apps that people use every day on their phones.',
     'steps': ['Build a simple app with Flutter or Android Studio', 'Connect it to an API or Firebase', 'Publish it or share the APK and a demo video']},
    {'id': 'security', 'name': 'Cybersecurity Analyst', 'area': 'IT & Software', 'depts': ['Computer Engineering', 'IT', 'Electronics'],
     'core': ['networking', 'linux', 'cybersecurity', 'operating systems', 'computer networks'], 'bonus': ['ethical hacking', 'python', 'aws', 'sql'],
     'kw': ['security', 'cyber', 'soc analyst', 'penetration'], 'pay': '4 - 12 LPA',
     'about': 'Protect systems and data by finding and fixing weaknesses.',
     'steps': ['Learn networking, Linux and the OWASP Top 10', 'Practise on safe labs such as TryHackMe', 'Earn an entry certification like Security+ or CEH']},
    {'id': 'embedded', 'name': 'Embedded Systems Engineer', 'area': 'Embedded Systems', 'depts': ['Electronics', 'Computer Engineering', 'IT'],
     'core': ['embedded c', 'microcontroller', 'c', 'arduino', 'iot'], 'bonus': ['rtos', 'raspberry pi', 'pcb design', 'verilog', 'vhdl'],
     'kw': ['embedded', 'firmware', 'iot', 'microcontroller', 'vlsi'], 'pay': '3.5 - 10 LPA',
     'about': 'Write the software that runs inside devices, from sensors to cars.',
     'steps': ['Be fluent in C and one microcontroller family', 'Build an IoT project with sensors and a dashboard', 'Learn an RTOS and read datasheets confidently']},
    {'id': 'mech-design', 'name': 'Mechanical Design Engineer', 'area': 'Core Engineering', 'depts': ['Mechanical'],
     'core': ['autocad', 'solidworks', 'catia', 'ansys', 'communication'], 'bonus': ['3d printing', 'matlab', 'teamwork', 'excel'],
     'kw': ['mechanical', 'design engineer', 'cad', 'manufacturing', 'production'], 'pay': '3 - 8 LPA',
     'about': 'Design and analyse machines and components with CAD and simulation.',
     'steps': ['Get certified in SolidWorks or CATIA', 'Complete a design and simulation project with ANSYS', 'Show your drawings and models in a portfolio']},
    {'id': 'civil-site', 'name': 'Civil / Structural Engineer', 'area': 'Core Engineering', 'depts': ['Civil'],
     'core': ['autocad', 'staad pro', 'etabs', 'revit', 'primavera'], 'bonus': ['excel', 'communication', 'leadership', 'teamwork'],
     'kw': ['civil', 'structural', 'site engineer', 'construction', 'quantity surveyor'], 'pay': '3 - 7 LPA',
     'about': 'Plan, design and supervise buildings and infrastructure.',
     'steps': ['Learn STAAD Pro or ETABS and design a small structure', 'Learn scheduling with Primavera', 'Do a site internship and document what you learned']},
]


def _resources(role):
    """Published resources whose title or tags mention the role's skills."""
    words = set(role['core'][:4]) | set(tokens(role['name']))
    scored = []
    for r in CareerResource.objects.filter(status='Published'):
        hay = set(tokens(r.title + ' ' + ' '.join(r.tags or []) + ' ' + r.category))
        hits = len(words & hay)
        if hits:
            scored.append((hits, r))
    scored.sort(key=lambda x: -x[0])
    return [{'id': r.id, 'title': r.title, 'type': r.resource_type} for _, r in scored[:3]]


def suggest(s, limit=5):
    have = {norm(x['n']) for x in s.skills}
    prefs = s.prefs or {}
    pref_roles = [r.lower() for r in prefs.get('roles', [])]
    pref_cats = prefs.get('cats', [])
    jobs = list(Job.objects.filter(approved=True, deadline__gte=timezone.localdate()).select_related('company'))
    interest = {}
    for a in s.applications.select_related('job'):
        interest[a.job.category] = interest.get(a.job.category, 0) + 1
    out = []
    for r in ROLES:
        core = [norm(k) for k in r['core']]
        bonus = [norm(k) for k in r['bonus']]
        core_hit = [k for k in core if k in have]
        bonus_hit = [k for k in bonus if k in have]
        dept = 1.0 if s.department in r['depts'] else 0.15
        pref = 0.0
        if r['area'] in pref_cats:
            pref += 0.5
        if any(p in r['name'].lower() or any(p in kw or kw in p for kw in r['kw']) for p in pref_roles):
            pref += 0.5
        pref += min(0.3, interest.get(r['area'], 0) * 0.1)
        fit = 0.55 * (len(core_hit) / len(core)) + 0.15 * (len(bonus_hit) / len(bonus)) + 0.2 * dept + 0.1 * clamp(pref)
        if dept < 0.5:
            fit *= 0.6
        title_hits = [j for j in jobs if any(k in j.title.lower() for k in r['kw'])]
        out.append({
            'id': r['id'], 'name': r['name'], 'area': r['area'], 'about': r['about'], 'pay': r['pay'], 'fit': round(fit * 100),
            'have': [k for k in core + bonus if k in have], 'missing': [k for k in core if k not in have], 'nice': [k for k in bonus if k not in have][:4],
            'steps': r['steps'], 'open_jobs': len(title_hits), 'resources': _resources(r),
            'why': ([f'You already know {len(core_hit)} of {len(core)} core skills'] if core_hit else ['You are starting fresh here'])
                   + (['Popular with ' + s.department + ' students'] if dept == 1.0 else ['Less common for ' + s.department + ', so it needs extra effort'])
                   + (['Matches your career preferences'] if pref >= 0.5 else []),
        })
    out.sort(key=lambda x: -x['fit'])
    return out[:limit]


def market_gap(s, role_id=None):
    """Which skills the open jobs ask for most, and how much of that demand the student covers."""
    have = {norm(x['n']) for x in s.skills}
    today = timezone.localdate()
    jobs = list(Job.objects.filter(approved=True, deadline__gte=today))
    mine = [j for j in jobs if s.department in j.departments] or jobs
    demand = {}
    for j in mine:
        for k in j.skills:
            demand[norm(k)] = demand.get(norm(k), 0) + 1
    rows = [{'skill': k, 'jobs': n, 'have': k in have, 'share': round(n / len(mine) * 100) if mine else 0} for k, n in demand.items()]
    rows.sort(key=lambda x: (-x['jobs'], x['skill']))
    top = rows[:12]
    covered = sum(r['jobs'] for r in rows if r['have'])
    total = sum(r['jobs'] for r in rows) or 1
    role = next((r for r in ROLES if r['id'] == role_id), None)
    role_gap = None
    if role:
        core = [norm(k) for k in role['core']]
        role_gap = {'id': role['id'], 'name': role['name'], 'have': [k for k in core if k in have], 'missing': [k for k in core if k not in have],
                    'nice': [norm(k) for k in role['bonus'] if norm(k) not in have], 'steps': role['steps'], 'resources': _resources(role)}
    priority = [r for r in rows if not r['have']][:6]
    return {'jobs_considered': len(mine), 'coverage': round(covered / total * 100), 'top': top, 'priority': priority, 'role': role_gap,
            'roles': [{'id': r['id'], 'name': r['name']} for r in ROLES]}
