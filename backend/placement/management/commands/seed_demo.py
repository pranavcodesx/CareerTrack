"""Fill demo data, or remove retired demo accounts with --prune-demo."""
import datetime, random
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone
from placement.models import (Recruiter, AptitudeAttempt, AptitudeQuestion, AptitudeTest, Activity, Application, Certification, Company, Drive, DriveRegistration, Interview, Job, Notification, Project,
                              Setting, Student, StatusEvent)

LANG, FW = {'Python', 'Java', 'C', 'C++', 'JavaScript'}, {'React', 'Django', 'Spring', 'Node.js'}
KIT = {'a': ['HTML', 'CSS', 'JavaScript', 'React', 'Git', 'SQL', 'Python'], 'b': ['Python', 'DSA', 'SQL', 'Django', 'Git', 'Java'],
       'c': ['SQL', 'Python', 'Excel', 'Power BI'], 'd': ['Java', 'SQL', 'Spring', 'Git', 'DSA'], 'e': ['C', 'Embedded', 'Python', 'Linux'],
       'f': ['AutoCAD', 'SolidWorks', 'Excel'], 'g': ['AutoCAD', 'STAAD', 'Excel'], 'h': ['JavaScript', 'Node.js', 'SQL', 'Git']}
COMPANIES = [('TCS', 'tcs', '+91 91234 56701'), ('Infosys', 'infosys', '+91 91234 56702'), ('Google', 'google', '+91 91234 56703'),
             ('Microsoft', 'microsoft', '+91 91234 56704'), ('Amazon', 'amazon', '+91 91234 56705'), ('Wipro', 'wipro', '+91 91234 56706'),
             ('L&T', 'larsentoubro', '+91 91234 56707'), ('Accenture', 'accenture', '+91 91234 56708')]
CI, CIE = ['Computer Engineering', 'IT'], ['Computer Engineering', 'IT', 'Electronics']
# title, company#, city, min%, package, skills, days to deadline, departments, max backlogs, 10th, 12th, category
JOBS = [('Frontend Developer', 4, 'Pune', 60, '6 - 12 LPA', ['HTML', 'CSS', 'JavaScript', 'React'], 19, CI, 0, 0, 0, 'Web Development'),
        ('Software Engineer', 3, 'Hyderabad', 70, '4 - 8 LPA', ['Python', 'DSA', 'SQL'], 23, CIE, 0, 0, 0, 'IT & Software'),
        ('System Engineer', 1, 'Pune', 55, '3 - 6 LPA', ['Java', 'SQL'], 13, CIE, 1, 60, 60, 'IT & Software'),
        ('Data Analyst', 2, 'Bangalore', 60, '4 - 7 LPA', ['SQL', 'Python', 'Excel'], 21, CI, 0, 55, 55, 'Data Science'),
        ('Backend Developer', 4, 'Pune', 65, '6 - 12 LPA', ['Python', 'Django', 'SQL'], 28, CI, 0, 0, 0, 'IT & Software'),
        ('DevOps Engineer', 5, 'Bangalore', 75, '8 - 14 LPA', ['Linux', 'Docker', 'Git'], 33, CI, 0, 0, 0, 'Cloud & DevOps'),
        ('Embedded Engineer', 6, 'Chennai', 60, '3.5 - 6 LPA', ['C', 'Embedded', 'Linux'], 16, ['Electronics'], 1, 60, 60, 'Embedded Systems'),
        ('Design Engineer', 7, 'Mumbai', 60, '4 - 6 LPA', ['AutoCAD', 'SolidWorks', 'Excel'], 9, ['Mechanical', 'Civil'], 1, 0, 0, 'Core Engineering'),
        ('Associate Software Engineer', 8, 'Pune', 55, '4.5 - 6.5 LPA', ['Java', 'SQL', 'JavaScript'], 6, CIE, 1, 60, 60, 'IT & Software')]
# name, email, department, score type, score, backlogs, skill kit, 12th %, city
STUDENTS = [('Swara Narkar', 'swara@example.com', 'Computer Engineering', 'CGPA', 8.2, 0, 'a', 88.2, 'Pune')]
RETIRED_DEMO_STUDENT_EMAILS = ('rahul@college.com', 'priya@college.com', 'amit@college.com', 'sneha@college.com',
                               'rohan@college.com', 'anjali@college.com', 'karan@college.com', 'neha@college.com',
                               'vikas@college.com', 'isha@college.com', 'sid@college.com')


def skill(n, soft=False):
    return {'n': n, 'c': 'soft' if soft else 'lang' if n in LANG else 'fw' if n in FW else 'tech'}


# Demo values for the new company / job detail fields (an admin can edit all of these from the admin panel).
COMPANY_INFO = {
    'TCS': ('Building on belief', 'A global IT services, consulting and business solutions company that helps organisations transform with technology.', '6L+', '50+'),
    'Infosys': ('Navigate your next', 'A global leader in next-generation digital services and consulting, working with clients in more than fifty countries.', '3L+', '50+'),
    'Google': ('Organising the world’s information', 'Google builds products used by billions of people, from Search and Maps to Cloud and Android.', '1.8L+', '50+'),
    'Microsoft': ('Empowering every person and organisation', 'Microsoft builds software, cloud services and devices that help people and businesses do more.', '2L+', '100+'),
    'Amazon': ('Work hard. Have fun. Make history.', 'Amazon is one of the world’s largest e-commerce and cloud computing companies.', '15L+', '100+'),
    'Wipro': ('Spirit of Wipro', 'A leading technology services and consulting company focused on building innovative solutions for clients.', '2L+', '60+'),
    'L&T': ('It’s all about Imagineering', 'Larsen & Toubro is a technology, engineering, construction and manufacturing conglomerate.', '4L+', '50+'),
    'Accenture': ('Let there be change', 'Accenture is a global professional services company with leading capabilities in digital, cloud and security.', '7L+', '120+'),
}
BENEFITS = ['Health insurance', 'Paid training and certifications', 'Flexible work hours', 'Relocation support', 'Performance bonus', 'Mentorship programme']
HIGHLIGHT_BY_TITLE = {'Frontend Developer': 'Top Hiring', 'Software Engineer': 'Featured', 'Backend Developer': 'Popular'}


def job_points(title, category):
    return '\n'.join([f'Work on {category} projects in the {title} role, from design to delivery.',
                      'Collaborate with cross-functional teams to deliver scalable, reliable work.',
                      'Follow best practices for quality, security and performance.',
                      'Learn from mentors and stay updated with the latest industry trends.'])


def enrich_demo(out):
    """Fill the new detail fields for demo companies and jobs (only where they are still empty), so the pages look complete."""
    n = 0
    for c in Company.objects.all():
        info = COMPANY_INFO.get(c.name)
        if info and not c.about:
            c.tagline, c.about, c.employees, c.countries = info; c.save(); n += 1
    for i, j in enumerate(Job.objects.select_related('company').order_by('id')):
        if j.benefits or j.company.name not in COMPANY_INFO:
            continue
        j.benefits = BENEFITS[i % 3: i % 3 + 4]
        j.qualification = 'B.E / B.Tech'
        j.experience = '0 - 1 Year' if i % 2 == 0 else 'Freshers'
        j.highlight = HIGHLIGHT_BY_TITLE.get(j.title, '')
        j.start_date = timezone.localtime(j.created).date()
        j.interview_date = j.deadline + datetime.timedelta(days=10) if i % 2 == 0 else None
        if 'You will work with experienced engineers' in j.description:
            j.description = job_points(j.title, j.category)
        j.save(); n += 1
    if n: out.write(f'Added detail fields to {n} demo companies/jobs')


def add_demo_interviews(out):
    """Give the demo student two upcoming interviews (only once) so the dashboard has something to show."""
    s = Student.objects.filter(user__username='swara@example.com').first()
    if not s or Interview.objects.filter(application__student=s).exists():
        return
    a = s.applications.filter(status='Shortlisted').order_by('-created').first()
    if not a:
        return
    base = timezone.localtime().replace(hour=10, minute=0, second=0, microsecond=0)
    Interview.objects.create(application=a, round_name='Technical Round', mode='On-campus', location='Placement Cell, Room 204',
                             scheduled=base + datetime.timedelta(days=4))
    Interview.objects.create(application=a, round_name='HR Round', mode='Online', location='Google Meet (link sent by email)',
                             scheduled=base + datetime.timedelta(days=9, hours=1, minutes=30))
    out.write('Added 2 demo interviews for swara@example.com')


APTITUDE = [
    ('General Aptitude Test', 'Aptitude', 'Quantitative, logical and verbal questions in the style of campus placement screening rounds.', 25, 40, 0.25, [
        ('Quantitative', 'What is 15% of 240?', ['30', '36', '40', '42'], 1, '15% of 240 = 0.15 x 240 = 36.'),
        ('Quantitative', 'A train 120 m long crosses a pole in 6 seconds. What is its speed in km/h?', ['54', '60', '72', '80'], 2, '120 / 6 = 20 m/s, and 20 x 18/5 = 72 km/h.'),
        ('Quantitative', 'The ages of A and B are in the ratio 3 : 5 and their sum is 48 years. How old is A?', ['16', '18', '20', '30'], 1, 'A = 3/8 x 48 = 18.'),
        ('Quantitative', 'What is the simple interest on Rs 5,000 at 8% per year for 3 years?', ['1,000', '1,200', '1,250', '1,400'], 1, 'SI = 5000 x 8 x 3 / 100 = 1,200.'),
        ('Quantitative', 'The average of 5 numbers is 24. If one number, 14, is removed, what is the average of the other 4?', ['25', '26', '26.5', '27'], 2, 'Total = 120. After removing 14 the total is 106, and 106 / 4 = 26.5.'),
        ('Quantitative', 'A can finish a job in 12 days and B in 24 days. Working together, how many days do they need?', ['6', '8', '9', '10'], 1, 'Per day they do 1/12 + 1/24 = 1/8 of the job, so 8 days.'),
        ('Logical', 'Find the next number: 2, 6, 12, 20, 30, ?', ['40', '42', '44', '48'], 1, 'The differences are 4, 6, 8, 10, so the next difference is 12 and 30 + 12 = 42.'),
        ('Logical', 'If CAT is written as DBU, how is DOG written?', ['EPH', 'DPH', 'EOH', 'FPI'], 0, 'Every letter moves one step forward: D to E, O to P, G to H.'),
        ('Logical', 'Pointing to a man, Riya says, "He is the son of my mother\'s only brother." How is the man related to Riya?', ['Brother', 'Uncle', 'Cousin', 'Nephew'], 2, 'Her mother\'s brother\'s son is her cousin.'),
        ('Logical', 'A man walks 5 km north, turns right and walks 3 km, then turns right again and walks 5 km. How far is he from the start?', ['3 km', '5 km', '8 km', '13 km'], 0, 'He ends up directly east of the start, exactly 3 km away.'),
        ('Logical', 'Which one is different from the others?', ['Square', 'Triangle', 'Circle', 'Cube'], 3, 'A cube is three dimensional, the others are flat shapes.'),
        ('Logical', 'All roses are flowers. Some flowers fade quickly. Which conclusion definitely follows?', ['All flowers are roses', 'Some roses fade quickly', 'No rose fades quickly', 'None of these definitely follows'], 3, 'The flowers that fade quickly may or may not include roses, so none of the conclusions is certain.'),
        ('Verbal', 'Choose the word closest in meaning to ABUNDANT.', ['Scarce', 'Plentiful', 'Rare', 'Limited'], 1, 'Abundant means present in large quantity, like plentiful.'),
        ('Verbal', 'Choose the word opposite in meaning to BENEVOLENT.', ['Kind', 'Generous', 'Malevolent', 'Charitable'], 2, 'Benevolent means well-meaning. Malevolent means wishing harm.'),
        ('Verbal', 'Choose the correct sentence.', ['She don\'t like tea.', 'She doesn\'t likes tea.', 'She doesn\'t like tea.', 'She not like tea.'], 2, 'With "she", the helping verb is "doesn\'t" and the main verb stays in its base form.'),
        ('Verbal', 'One word for "a person who speaks many languages".', ['Polyglot', 'Orator', 'Bibliophile', 'Pedant'], 0, 'A polyglot knows and uses several languages.'),
    ]),
    ('Technical Fundamentals', 'Technical', 'Core computer science and web basics asked in software company screening tests.', 15, 50, 0, [
        ('Technical', 'What is the time complexity of binary search on a sorted array?', ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], 1, 'Each step halves the search space, giving O(log n).'),
        ('Technical', 'Which data structure follows the LIFO (last in, first out) rule?', ['Queue', 'Stack', 'Array', 'Heap'], 1, 'A stack removes the most recently added item first.'),
        ('Technical', 'Which SQL clause filters groups after aggregation?', ['WHERE', 'GROUP BY', 'HAVING', 'ORDER BY'], 2, 'WHERE filters rows before grouping. HAVING filters groups afterwards.'),
        ('Technical', 'Wrapping data and the methods that use it into one unit is called:', ['Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction'], 2, 'Encapsulation bundles data and behaviour together, often hiding the data.'),
        ('Technical', 'Which HTTP status code means "Not Found"?', ['200', '301', '404', '500'], 2, '404 means the requested resource does not exist.'),
        ('Technical', 'Which of these is NOT a property of a primary key?', ['It is unique', 'It is not null', 'It can have duplicate values', 'It identifies a row'], 2, 'A primary key can never repeat.'),
        ('Technical', 'Which sorting algorithm has a worst case of O(n log n)?', ['Quick sort', 'Bubble sort', 'Merge sort', 'Insertion sort'], 2, 'Merge sort is O(n log n) in every case. Quick sort degrades to O(n squared).'),
        ('Technical', 'Which Git command creates a local copy of a remote repository?', ['git init', 'git clone', 'git commit', 'git push'], 1, 'git clone downloads the repository and its history.'),
        ('Technical', 'Which OSI layer is responsible for routing packets between networks?', ['Data link', 'Network', 'Transport', 'Session'], 1, 'The network layer (IP) handles addressing and routing.'),
        ('Technical', 'What does len([1, 2, 3] * 2) return in Python?', ['3', '5', '6', '9'], 2, 'The list is repeated twice to give 6 items.'),
    ]),
]


def add_demo_tests(out):
    """Two ready-made tests plus a few finished attempts so the results pages are not empty (added only once)."""
    if AptitudeTest.objects.exists():
        return
    import random
    rnd = random.Random(7)
    made = []
    for title, cat, desc, dur, pas, neg, qs in APTITUDE:
        t = AptitudeTest.objects.create(title=title, category=cat, description=desc, duration=dur, pass_percent=pas, negative_marking=neg,
                                        max_attempts=2, status='Published')
        for i, (sec, q, opts, ans, ex) in enumerate(qs):
            AptitudeQuestion.objects.create(test=t, section=sec, text=q, options=opts, answer=ans, explanation=ex, order=i)
        made.append(t)
    students = list(Student.objects.filter(user__username='swara@example.com', onboarded=True))
    for t in made:
        questions = list(t.questions.all())
        for k, s in enumerate(students):
            skill = 0.45 + 0.08 * k
            a = AptitudeAttempt.objects.create(test=t, student=s, order=[q.id for q in questions],
                                               started=timezone.now() - datetime.timedelta(days=k + 1, minutes=30))
            for q in questions:
                r = rnd.random()
                if r < skill:
                    a.answers[str(q.id)] = q.answer
                elif r < skill + 0.35:
                    a.answers[str(q.id)] = (q.answer + 1 + rnd.randrange(len(q.options) - 1)) % len(q.options)
            from placement.views_tests import grade
            grade(a)
            a.submitted = a.started + datetime.timedelta(minutes=t.duration - rnd.randrange(3, 9))
            a.save()
    out.write(f'Added {len(made)} demo aptitude tests with {len(made) * len(students)} attempts')


def demo_resume_pdf():
    """A small real PDF (text based) so the AI Resume Analyzer has something to read in the demo."""
    lines = ['Swara Narkar', 'swara@example.com | +91 98765 43210 | Pune | github.com/swara-narkar', 'Summary',
             'Final year Computer Engineering student interested in web development and data.', 'Education',
             'B.E. Computer Engineering, Sample Institute of Technology, CGPA 8.2', 'Skills', 'Python, JavaScript, React, HTML, CSS, SQL, Git',
             'Projects', 'E-Commerce Website: built a full stack shop with React, Node.js and MongoDB', 'Designed a REST API and a product search feature',
             'Certifications', 'Full Stack Development - Coursera 2025']
    stream = 'BT /F1 11 Tf 40 780 Td 16 TL ' + ' '.join('(%s) Tj T*' % l.replace('(', '[').replace(')', ']') for l in lines) + ' ET'
    objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
            '<< /Length %d >>\nstream\n%s\nendstream' % (len(stream), stream), '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
    out, offs = '%PDF-1.4\n', []
    for i, o in enumerate(objs, 1):
        offs.append(len(out)); out += '%d 0 obj\n%s\nendobj\n' % (i, o)
    x = len(out)
    out += 'xref\n0 %d\n0000000000 65535 f \n' % (len(objs) + 1) + ''.join('%010d 00000 n \n' % o for o in offs)
    out += 'trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF' % (len(objs) + 1, x)
    return out.encode('latin-1')


def add_demo_resume(out):
    """Give the demo student a readable resume file when the stored one is missing (one fixed file, never duplicated)."""
    from django.core.files.base import ContentFile
    from django.core.files.storage import default_storage
    s = Student.objects.filter(user__username='swara@example.com').first()
    if not s:
        return
    try:
        if s.resume and default_storage.exists(s.resume.name) and default_storage.size(s.resume.name) > 200:
            return
    except Exception:
        pass
    path = 'resumes/swara_demo_resume.pdf'
    if not default_storage.exists(path):
        default_storage.save(path, ContentFile(demo_resume_pdf()))
    s.resume.name = path
    s.resume_name = 'Swara_Narkar_Resume.pdf'
    s.save()
    out.write('Added a demo resume PDF for swara@example.com')


def add_demo_recruiters(out):
    """Create the single recruiter account shown on the demo login page."""
    if Recruiter.objects.exists():
        return
    company = Company.objects.filter(name__icontains='Infosys').first() or Company.objects.first()
    if not company:
        return
    u = User.objects.create_user(username='recruiter@infosys.com', email='recruiter@infosys.com', password='recruiter123', first_name='Anita Kulkarni')
    Recruiter.objects.create(user=u, company=company, company_name=company.name, designation='Talent Acquisition Lead', phone='9822012345', status='Approved')
    out.write('Added demo recruiter: recruiter@infosys.com / recruiter123')


def add_demo_extras(out):
    """Everything added after the first release. Safe to run again on an existing database: each helper only adds what is missing."""
    add_demo_drives(out)
    add_demo_tests(out)
    add_demo_recruiters(out)
    add_demo_resume(out)


def add_demo_drives(out):
    """Add a few upcoming and past campus drives (only once) so the calendar and drives pages have content."""
    if Drive.objects.exists():
        return
    cos = list(Company.objects.order_by('id')[:6])
    if len(cos) < 4:
        return
    today = timezone.localdate()
    D = datetime.timedelta
    rows = [
        (cos[0], 'Pre-Placement Talk', 3, '11:00 AM', 'Seminar Hall A', 'On-campus', [], 'Company overview, roles on offer and a Q&A with the hiring team.', 2),
        (cos[1], 'Online Aptitude Round', 6, '10:00 AM', 'Online test link sent by email', 'Online', ['Computer Engineering', 'IT'], 'Quantitative, logical and basic coding questions. Keep your student ID ready.', 5),
        (cos[2], 'Campus Hiring Day', 12, '09:30 AM', 'Placement Cell, Block C', 'On-campus', [], 'Group discussion, technical interview and HR round on the same day.', 10),
        (cos[3], 'Hackathon Hiring Challenge', 19, '09:00 AM', 'Innovation Lab', 'Hybrid', ['Computer Engineering', 'IT', 'Electronics'], 'A 6 hour build challenge. Top teams get a direct interview.', 17),
        (cos[0], 'Resume Shortlisting Drive', -9, '10:00 AM', 'Placement Cell', 'On-campus', [], 'Resumes were screened and shortlisted students were called for interviews.', -12),
    ]
    made = []
    for company, title, days, tm, venue, mode, depts, desc, reg in rows:
        made.append(Drive.objects.create(company=company, title=title, drive_date=today + D(days=days), start_time=tm, venue=venue,
                                         mode=mode, departments=depts, description=desc, register_by=today + D(days=reg)))
    s = Student.objects.filter(user__username='swara@example.com').first()
    if s:
        DriveRegistration.objects.get_or_create(drive=made[0], student=s)
    out.write(f'Added {len(made)} demo placement drives')


class Command(BaseCommand):
    help = 'Create demo companies, jobs, students, applications and the admin account'

    def add_arguments(self, parser):
        parser.add_argument('--reset', action='store_true')
        parser.add_argument('--prune-demo', action='store_true', help='Remove retired demo student and pending recruiter accounts only')

    def handle(self, *args, **o):
        if o['prune_demo']:
            if o['reset']:
                raise CommandError('--prune-demo cannot be combined with --reset.')
            student_ids = list(Student.objects.filter(
                user__username__in=RETIRED_DEMO_STUDENT_EMAILS,
                user__is_staff=False,
            ).values_list('user_id', flat=True))
            recruiter_ids = list(Recruiter.objects.filter(
                user__username='hr@newtech.example',
                status='Pending',
            ).values_list('user_id', flat=True))
            if student_ids:
                User.objects.filter(pk__in=student_ids).delete()
            if recruiter_ids:
                User.objects.filter(pk__in=recruiter_ids, is_staff=False).delete()
            removed_activities = Activity.objects.filter(text__in=(
                'Status updated for Priya Patel',
                'New student registered: Siddharth Rao',
            )).count()
            Activity.objects.filter(text__in=(
                'Status updated for Priya Patel',
                'New student registered: Siddharth Rao',
            )).delete()
            self.stdout.write(self.style.SUCCESS(
                f'Removed {len(student_ids)} retired demo student account(s), '
                f'{len(recruiter_ids)} pending demo recruiter account(s), '
                f'and {removed_activities} demo activity record(s).'
            ))
            return
        if o['reset']:
            for m in (Application, Job, Company, Notification, Activity, Drive, AptitudeTest, Recruiter):
                m.objects.all().delete()
            User.objects.all().delete()
        has_staff = User.objects.filter(is_staff=True).exists()
        admin, _ = User.objects.get_or_create(
            username='admin@careertrack.com',
            defaults={'email': 'admin@careertrack.com', 'first_name': 'Admin User'},
        )
        admin.email = 'admin@careertrack.com'
        admin.first_name = 'Admin User'
        admin.is_staff = True
        admin.is_superuser = True
        admin.is_active = True
        admin.set_password('admin123')
        admin.save()
        if has_staff:
            demo_user = User.objects.filter(username='pranav@example.com', is_staff=False).first()
            if demo_user:
                if User.objects.filter(username='swara@example.com').exclude(pk=demo_user.pk).exists():
                    raise CommandError('Cannot rename the demo student: swara@example.com is already in use.')
                demo_user.username = demo_user.email = 'swara@example.com'
                demo_user.first_name = 'Swara Narkar'
                demo_user.save(update_fields=['username', 'email', 'first_name'])
                demo_user.student.gender = 'Female'
                demo_user.student.save(update_fields=['gender'])
                self.stdout.write('Updated demo student: swara@example.com / student123')
                add_demo_interviews(self.stdout)
                enrich_demo(self.stdout)
                add_demo_extras(self.stdout)
                return
            add_demo_interviews(self.stdout)
            enrich_demo(self.stdout)
            add_demo_extras(self.stdout)
            return self.stdout.write('Data already exists. Use --reset to recreate it.')
        rnd, now = random.Random(11), timezone.now()
        Setting.get()
        cos = [Company.objects.create(name=n, website=f'https://www.{d}.com', phone=p) for n, d, p in COMPANIES]
        jobs = [Job.objects.create(title=t, company=cos[c - 1], location=l, min_percentage=m, package=pk, skills=sk,
                                   deadline=timezone.localdate() + datetime.timedelta(days=dd), departments=dp, max_backlogs=mb,
                                   min_10th=a, min_12th=b, category=cat,
                                   description=f'We are hiring a {t} to build and ship real products. You will work with experienced engineers, learn on the job and own your work from day one.')
                for t, c, l, m, pk, sk, dd, dp, mb, a, b, cat in JOBS]
        studs = []
        for i, (n, e, d, sty, sc, bk, kit, p12, city) in enumerate(STUDENTS):
            u = User.objects.create_user(e, e, 'student123', first_name=n)
            s = Student.objects.create(
                user=u, phone=f'+91 9{8765 + i:04d} {43210 + i * 111}', department=d, score_type=sty, score=sc, backlogs=bk, p12=p12,
                p10=round(rnd.uniform(70, 93), 1), dob=datetime.date(2003, 1 + i % 12, 10 + i), gender='Male' if i % 3 else 'Female',
                location=city, address=f'{10 + i}, Main Road, {city}', college='Sample Institute of Technology', degree='B.E.',
                current_year='4th Year', passing_year=2026, onboarded=True, onboarding_step=9,
                skills=[skill(k) for k in KIT[kit]] + [skill('Communication', True), skill('Teamwork', True)],
                prefs={'roles': ['Software Developer'], 'locs': [city, 'Pune'], 'types': ['Full-Time'], 'sal': 4, 'cats': ['IT & Software']},
                resume_name=f'{n.replace(" ", "_")}_Resume.pdf', resume_date=timezone.localdate() - datetime.timedelta(days=20))
            s.resume.name = f'resumes/demo_{s.pk}.pdf'
            s.save()
            studs.append(s)
        p = studs[0]
        Project.objects.create(student=p, name='E-Commerce Website', description='A full-stack e-commerce platform', tech='React, Node.js, MongoDB', link='https://github.com/swara/shop')
        Certification.objects.create(student=p, name='Full Stack Development', issuer='Coursera', year='2025')
        def add(si, ji, status, ago):
            s, j = studs[si - 1], jobs[ji - 1]
            if Application.objects.filter(student=s, job=j).exists():
                return
            t0 = now - datetime.timedelta(days=ago)
            a = Application.objects.create(student=s, job=j, status=status, created=t0)
            StatusEvent.objects.create(application=a, status='Applied', date=t0)
            if status in ('Shortlisted', 'Selected'):
                StatusEvent.objects.create(application=a, status='Shortlisted', date=t0 + datetime.timedelta(days=3))
            if status == 'Selected':
                StatusEvent.objects.create(application=a, status='Selected', date=t0 + datetime.timedelta(days=8))
            if status == 'Rejected':
                StatusEvent.objects.create(application=a, status='Rejected', date=t0 + datetime.timedelta(days=5))
        add(1, 1, 'Applied', 3); add(1, 4, 'Shortlisted', 14); add(1, 2, 'Selected', 40)
        for text, h in (('Your application for Data Analyst has been shortlisted', 2), ('New job opportunity: Backend Developer at Microsoft', 26),
                        ('Welcome to CareerTrack! Complete your profile to see jobs you are eligible for.', 50)):
            Notification.objects.create(student=p, text=text, created=now - datetime.timedelta(hours=h), read=h > 40)
        for text, h in (('New application from Swara Narkar for Frontend Developer', .05), ('Company Accenture added a job', 3),
                        ('Status updated for Swara Narkar', 5), ('New student registered: Swara Narkar', 30)):
            Activity.objects.create(text=text, created=now - datetime.timedelta(hours=h))
        add_demo_interviews(self.stdout)
        add_demo_extras(self.stdout)
        enrich_demo(self.stdout)
        self.stdout.write(self.style.SUCCESS(f'Demo data ready: {len(studs)} students, {len(jobs)} jobs, {Application.objects.count()} applications.'))
        self.stdout.write('Admin: admin@careertrack.com / admin123      Student: swara@example.com / student123')
