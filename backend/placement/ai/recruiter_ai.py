"""Free AI helpers for recruiters (no API key): a job description writer and a short brief for each candidate."""
from ..models import Application
from . import careers, knowledge
from .textutil import norm, tokens

DUTIES = {
    'web': ['Build and maintain responsive web pages and reusable components', 'Connect the user interface to APIs and fix bugs reported by users', 'Write clean, tested code and take part in code reviews', 'Work with designers and product owners to ship features on time'],
    'backend': ['Design, build and maintain APIs and services that power our applications', 'Model data and write efficient database queries', 'Write unit tests and fix production issues with the team', 'Document your work and take part in code reviews'],
    'data': ['Collect, clean and analyse data to answer business questions', 'Build dashboards and reports that managers can act on', 'Write SQL queries and scripts to automate recurring analysis', 'Explain findings clearly to non-technical colleagues'],
    'ml': ['Prepare data and train, test and improve machine learning models', 'Turn experiments into reliable, deployed features', 'Track results and explain model behaviour to the team', 'Read research and suggest practical improvements'],
    'devops': ['Automate builds, tests and deployments with CI/CD pipelines', 'Monitor systems and respond to incidents', 'Manage cloud resources and keep them secure and cost efficient', 'Write scripts and documentation that make the team faster'],
    'qa': ['Design and run test cases for new and existing features', 'Report bugs clearly and verify fixes', 'Automate repeated tests with scripts or frameworks', 'Work with developers to improve product quality'],
    'mobile': ['Build and maintain mobile app screens and features', 'Integrate APIs, notifications and local storage', 'Test on real devices and fix performance issues', 'Publish releases and respond to user feedback'],
    'security': ['Monitor systems and logs for suspicious activity', 'Test applications and networks for weaknesses and report them', 'Help the team fix vulnerabilities and follow security best practices', 'Prepare simple reports on risks and fixes'],
    'embedded': ['Write and debug firmware for microcontrollers and devices', 'Test hardware and software together on the bench', 'Read datasheets and schematics and work with the hardware team', 'Document designs and test results'],
    'mech': ['Prepare 2D drawings and 3D models using CAD tools', 'Support design calculations, simulation and testing', 'Coordinate with manufacturing and suppliers', 'Maintain design documents and follow quality standards'],
    'civil': ['Assist in structural design, drawings and quantity estimates', 'Visit sites, record progress and report issues', 'Support planning and scheduling of work', 'Follow safety rules and quality standards'],
    'generic': ['Take ownership of tasks assigned by your team lead and deliver them on time', 'Learn the company tools and processes quickly', 'Work with your team and communicate progress clearly', 'Document your work and share what you learn'],
}
ROLE_DUTY = {'fullstack': 'web', 'frontend': 'web', 'backend': 'backend', 'data-analyst': 'data', 'ml-engineer': 'ml', 'devops': 'devops', 'qa': 'qa',
             'mobile': 'mobile', 'security': 'security', 'embedded': 'embedded', 'mech-design': 'mech', 'civil-site': 'civil'}


def _role_for(title, skills):
    low = title.lower()
    for r in careers.ROLES:
        if any(k in low for k in r['kw']):
            return r
    have = {norm(s) for s in skills}
    best, hit = None, 0
    for r in careers.ROLES:
        h = len(have & {norm(k) for k in r['core']})
        if h > hit:
            best, hit = r, h
    return best if hit >= 2 else None


def write_job_description(title, skills=None, job_type='Full Time', location='', departments=None, min_pct=None, max_backlogs=None):
    skills = [s.strip() for s in (skills or []) if s and s.strip()]
    role = _role_for(title, skills)
    suggested = []
    if role:
        suggested = [k.title() if len(k) > 3 else k.upper() for k in role['core'] if norm(k) not in {norm(s) for s in skills}][:5]
    use = skills or [k.title() if len(k) > 3 else k.upper() for k in (role['core'][:5] if role else [])]
    duties = DUTIES[ROLE_DUTY.get(role['id'], 'generic')] if role else DUTIES['generic']
    place = f' in {location}' if location else ''
    intern = job_type.lower().startswith('intern')
    about = (f'We are hiring a **{title}**{place}. ' + (role['about'] + ' ' if role else '') +
             ('This internship is a chance to learn on real work with guidance from experienced engineers.' if intern else 'This is a great first role for fresh graduates who want to learn fast and take ownership.'))
    reqs = []
    if departments:
        reqs.append(f'Degree in {", ".join(departments)}')
    reqs.append(f'Good working knowledge of {", ".join(use[:-1]) + " and " + use[-1] if len(use) > 1 else use[0]}' if use else 'Strong fundamentals in your branch')
    if min_pct:
        reqs.append(f'At least {min_pct:g}% in graduation' + (f' and not more than {max_backlogs} active backlog(s)' if max_backlogs is not None else ''))
    reqs += ['Good communication and a habit of learning independently', 'A project or internship that shows your practical skills']
    nice = [k.title() if len(k) > 3 else k.upper() for k in (role['bonus'][:4] if role else [])]
    process = ['Online aptitude and technical screening', 'Technical interview (basics, projects and problem solving)', 'HR interview and offer']
    text = (f'About the role\n{about}\n\nWhat you will do\n' + '\n'.join(f'• {d}' for d in duties) + '\n\nWhat we are looking for\n' + '\n'.join(f'• {r}' for r in reqs)
            + (('\n\nGood to have\n' + '\n'.join(f'• {n}' for n in nice)) if nice else '') + '\n\nSelection process\n' + '\n'.join(f'{i}. {p}' for i, p in enumerate(process, 1)))
    tips = []
    if len(skills) > 8:
        tips.append('You listed many required skills. Long lists reduce the number of eligible students. Keep 4 to 6 must-haves and move the rest to "good to have".')
    if not skills:
        tips.append('Add the skills you need. Students are matched to jobs mainly by skills, so a job without skills reaches fewer of the right candidates.')
    if min_pct and min_pct > 75:
        tips.append(f'A {min_pct:g}% cut-off removes most of the batch. Consider a lower cut-off and use the interview to filter.')
    if role and suggested:
        tips.append('Roles like this usually ask for: ' + ', '.join(suggested) + '. Add any that you really need.')
    return {'description': text, 'skills': use, 'suggested_skills': suggested, 'role': role['name'] if role else '', 'typical_pay': role['pay'] if role else '', 'tips': tips}


def brief(application):
    """A short, factual summary of one applicant for one job, with suggested interview questions."""
    s, j = application.student, application.job
    need = [norm(k) for k in j.skills]
    have = {norm(x['n']) for x in s.skills}
    hit = [k for k in need if k in have]
    miss = [k for k in need if k not in have]
    projects = list(s.projects.all())
    certs = list(s.certs.all())
    strengths, gaps, flags = [], [], []
    if need:
        (strengths if len(hit) / len(need) >= 0.6 else gaps).append(f'Matches {len(hit)} of {len(need)} required skills' + (f' ({", ".join(hit[:4])})' if hit else ''))
    if miss:
        gaps.append('Missing: ' + ', '.join(miss[:4]))
    if s.percentage >= j.min_percentage + 10:
        strengths.append(f'{s.percentage:g}% is well above the {j.min_percentage:g}% cut-off')
    elif s.percentage < j.min_percentage + 3:
        flags.append(f'Marks ({s.percentage:g}%) are close to the {j.min_percentage:g}% cut-off')
    if projects:
        strengths.append(f'{len(projects)} project{"s" if len(projects) != 1 else ""}: ' + ', '.join(p.name for p in projects[:3]))
    else:
        gaps.append('No projects listed')
    if certs:
        strengths.append(f'{len(certs)} certification{"s" if len(certs) != 1 else ""}')
    if s.backlogs:
        flags.append(f'{s.backlogs} active backlog{"s" if s.backlogs != 1 else ""}')
    if not s.resume:
        flags.append('No resume uploaded')
    interviews = Application.objects.filter(student=s, status__in=['Interview', 'Shortlisted', 'Selected']).exclude(pk=application.pk).count()
    if interviews:
        strengths.append(f'Also progressing in {interviews} other application{"s" if interviews != 1 else ""}')
    summary = (f'{s.name} is a {s.degree or "B.E."} {s.department} student at {s.college or "their college"} with {s.percentage:g}% marks. '
               + (f'They cover {len(hit)} of {len(need)} required skills. ' if need else '') + ('Strongest evidence: ' + projects[0].name + '. ' if projects else '')
               + ('Watch out for: ' + '; '.join(flags[:2]) + '.' if flags else 'No red flags on the profile.'))
    qs = []
    for q in knowledge.tech_for([k for k in need if k in have] or [x['n'] for x in s.skills])[:2]:
        qs.append({'q': q['q'], 'why': 'Checks a skill on the profile'})
    if projects:
        qs.append({'q': f'Walk me through "{projects[0].name}". What was your role and what was the hardest problem you solved?', 'why': 'Tests depth on their own project'})
    if miss:
        qs.append({'q': f'The job needs {miss[0]}, which is not on your profile. How would you get productive in it within a month?', 'why': 'Probes the biggest skill gap'})
    qs.append({'q': 'Tell me about a time you worked in a team and something went wrong. What did you do?', 'why': 'Teamwork and ownership'})
    qs.append({'q': f'Why do you want to work as a {j.title} at {j.company.name}?', 'why': 'Motivation and company research'})
    return {'summary': summary, 'strengths': strengths, 'gaps': gaps, 'flags': flags, 'questions': qs[:6]}
