"""Run with:  python manage.py test"""
import datetime, io, json, re, tempfile
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.cache import cache
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.test.client import encode_multipart
from django.utils import timezone
from . import logic
from .models import Activity, Setting, Recruiter, RecruiterNotification, AptitudeAttempt, AptitudeQuestion, AptitudeTest, Application, CareerResource, Certification, Company, Drive, DriveRegistration, Interview, Job, Notification, Project, SavedJob, Setting, StatusEvent, Student


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'], DEBUG=True)   # fast tests; DEBUG shows the reset code
class ApiTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())

    def req(self, method, path, data=None, token=None, **kw):
        h = {'HTTP_AUTHORIZATION': f'Bearer {token}'} if token else {}
        if data is not None and not kw.get('files'):
            return getattr(self.client, method)('/api' + path, json.dumps(data), content_type='application/json', **h)
        return getattr(self.client, method)('/api' + path, data or {}, **h)

    def multipart_put(self, path, data, token):
        boundary = 'BoUnDaRyStRiNg'
        return self.client.generic(
            'PUT', '/api' + path, encode_multipart(boundary, data),
            content_type=f'multipart/form-data; boundary={boundary}',
            HTTP_AUTHORIZATION=f'Bearer {token}',
        )

    def login(self, email, pw, role='student'):
        r = self.req('post', '/auth/login', {'email': email, 'password': pw, 'role': role})
        self.assertEqual(r.status_code, 200, r.content)
        return r.json()['token']

    def test_login_roles_and_lockout(self):
        self.login('swara@example.com', 'student123')
        self.login('admin@careertrack.com', 'admin123', 'admin')
        self.assertEqual(self.req('post', '/auth/login', {'email': 'swara@example.com', 'password': 'student123', 'role': 'admin'}).status_code, 401)
        self.assertEqual(Student.objects.get(user__username='swara@example.com').name, 'Swara Narkar')
        for _ in range(5):
            self.req('post', '/auth/login', {'email': 'x@y.com', 'password': 'bad'})
        self.assertEqual(self.req('post', '/auth/login', {'email': 'x@y.com', 'password': 'bad'}).status_code, 429)

    def test_seed_demo_updates_legacy_student(self):
        student = Student.objects.get(user__username='swara@example.com')
        student.user.username = student.user.email = 'pranav@example.com'
        student.user.first_name = 'Pranav Sharma'
        student.user.save()
        student.gender = 'Male'
        student.save()
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())
        student.refresh_from_db()
        self.assertEqual(student.user.username, 'swara@example.com')
        self.assertEqual(student.name, 'Swara Narkar')
        self.assertEqual(student.gender, 'Female')

    def test_seed_demo_restores_admin_login_when_staff_user_exists(self):
        User.objects.filter(username='admin@careertrack.com').delete()
        User.objects.create_user('other-admin@example.com', password='other-password', is_staff=True)

        cache.clear()

        call_command('seed_demo', stdout=io.StringIO())

        admin = User.objects.get(username='admin@careertrack.com')
        self.assertTrue(admin.is_staff)
        self.assertTrue(admin.is_superuser)
        self.assertTrue(admin.check_password('admin123'))

    def test_register_and_onboarding_wizard(self):
        r = self.req('post', '/auth/register', {'name': 'Test User', 'email': 't@x.com', 'phone': '9876543210', 'password': 'Pass1234'})
        self.assertEqual(r.status_code, 200, r.content)
        self.assertTrue(r.json()['verify'])
        self.assertNotIn('token', r.json())
        student = Student.objects.get(user__username='t@x.com')
        self.assertEqual(student.department, '')
        from django.core import mail
        code = re.search(r'\b(\d{6})\b', mail.outbox[-1].body).group(1)
        t = self.req('post', '/auth/verify', {'email': 't@x.com', 'code': code}).json()['token']
        admin = self.login('admin@careertrack.com', 'admin123', 'admin')
        roster = self.req('get', '/admin/bootstrap', token=admin).json()['st']
        self.assertNotIn(student.id, [entry['id'] for entry in roster])
        self.assertEqual(self.req('post', '/auth/register', {'name': 'A', 'email': 'bad', 'phone': '1', 'password': 'x'}).status_code, 400)
        self.assertEqual(self.req('put', '/student/profile', {'finish': True}, t).status_code, 400)     # cannot finish early
        steps = [{'dob': '2003-07-15', 'gender': 'Male', 'loc': 'Pune', 'ad': '12 Road, Pune', 'step': 3},
                 {'col': 'ABC College', 'deg': 'B.Tech', 'd': 'IT', 'yr': '4th Year', 'py': 2026, 'p10': 90, 'p12': 85, 'sty': 'CGPA', 'sc': 8.5, 'bk': 0, 'step': 4},
                 {'skills': [{'n': 'Python', 'c': 'lang'}, {'n': 'SQL', 'c': 'tech'}, {'n': 'Django', 'c': 'fw'}, {'n': 'Teamwork', 'c': 'soft'}], 'step': 5}]
        for s in steps:
            self.assertEqual(self.req('put', '/student/profile', s, t).status_code, 200)
        me = self.req('put', '/student/profile', {'finish': True}, t).json()['me']
        self.assertTrue(me['ob'])
        roster = self.req('get', '/admin/bootstrap', token=admin).json()['st']
        self.assertIn(student.id, [entry['id'] for entry in roster])
        self.assertEqual(me['pct'], 80.8)                      # 8.5 CGPA x 9.5
        self.assertEqual(me['sec']['skills'], True)
        up = self.client.post('/api/student/resume', {'file': SimpleUploadedFile('cv.pdf', b'%PDF-1.4 test')}, HTTP_AUTHORIZATION=f'Bearer {t}')
        self.assertEqual(up.status_code, 200, up.content)
        bad = self.client.post('/api/student/resume', {'file': SimpleUploadedFile('cv.exe', b'x')}, HTTP_AUTHORIZATION=f'Bearer {t}')
        self.assertEqual(bad.status_code, 400)

    def test_apply_rules(self):
        t = self.login('swara@example.com', 'student123')
        student = Student.objects.get(user__username='swara@example.com')
        Application.objects.filter(student=student).delete()
        policy = Setting.get()
        policy.one_offer = False
        policy.save(update_fields=['one_offer'])
        j2 = Job.objects.get(title='Software Engineer')               # Swara is eligible (67% skills)
        r = self.req('post', '/student/applications', {'job': j2.id}, t)
        self.assertEqual(r.status_code, 200, r.content)
        self.assertEqual(self.req('post', '/student/applications', {'job': j2.id}, t).status_code, 400)    # duplicate
        j3 = Job.objects.get(title='System Engineer')                  # needs Java -> skills below 60%
        j3.departments = ['Mechanical']
        j3.min_percentage = 99
        j3.save()
        self.assertEqual(self.req('post', '/student/applications', {'job': j3.id}, t).status_code, 200)
        a = Application.objects.get(student__user__username='swara@example.com', job=j2)
        self.assertEqual(self.req('delete', f'/student/applications/{a.id}', token=t).status_code, 200)      # withdraw
        j2.deadline = timezone.localdate() - datetime.timedelta(days=1); j2.save()
        self.assertIn('deadline', self.req('post', '/student/applications', {'job': j2.id}, t).json()['error'])

    def test_admin_can_mark_one_activity_notification_as_read(self):
        token = self.login('admin@careertrack.com', 'admin123', 'admin')
        first = Activity.objects.create(text='First activity')
        second = Activity.objects.create(text='Second activity')
        response = self.req('post', '/admin/notifications/read', {'id': first.id}, token)
        self.assertEqual(response.status_code, 200, response.content)
        first.refresh_from_db()
        second.refresh_from_db()
        self.assertTrue(first.read)
        self.assertFalse(second.read)

    def test_new_application_notifies_company_recruiters(self):
        token = self.login('swara@example.com', 'student123')
        student = Student.objects.get(user__username='swara@example.com')
        policy = Setting.get()
        policy.one_offer = False
        policy.save(update_fields=['one_offer'])
        company = Recruiter.objects.get(user__username='recruiter@infosys.com').company
        job = Job.objects.create(
            title='Recruiter notification test', company=company, location='Pune',
            deadline=timezone.localdate() + datetime.timedelta(days=20),
            departments=[student.department], skills=[], package='5 - 8 LPA')
        response = self.req('post', '/student/applications', {'job': job.id}, token)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertTrue(RecruiterNotification.objects.filter(
            recruiter__company=company, text__contains='New application').exists())

    def test_skill_gap_logic_uses_department_and_skill_threshold(self):
        student = Student(department='IT', skills=[{'n': 'Python'}, {'n': 'HTML'}])
        company = Company(name='Skill Gap Logic Test')
        jobs = [
            Job(title='SQL and CSS', company=company, departments=['IT'], skills=['python', 'HTML', 'SQL', 'CSS']),
            Job(title='SQL match', company=company, departments=['IT'], skills=['Python', 'html', 'sql']),
            Job(title='SQL still short', company=company, departments=['IT'], skills=['SQL', 'Python', 'HTML', 'CSS', 'JS', 'React']),
            Job(title='Wrong department', company=company, departments=['Mechanical'], skills=['SQL']),
        ]

        result = logic.skill_gap(student, jobs)
        sql = next(item for item in result if item['skill'] == 'SQL')
        self.assertEqual(sql, {
            'skill': 'SQL', 'job_count': 3,
            'job_titles': ['SQL and CSS', 'SQL match', 'SQL still short'],
            'more_jobs': 1,
        })
        self.assertNotIn('Wrong department', [title for item in result for title in item['job_titles']])
        self.assertEqual([x['n'] for x in student.skills], ['Python', 'HTML'])
        many_jobs = [
            Job(title=f'Kubernetes job {i}', company=company, departments=['IT'], skills=['Kubernetes'])
            for i in range(4)
        ] + [
            Job(title=f'Unique skill job {i}', company=company, departments=['IT'], skills=[f'UniqueSkill{i}'])
            for i in range(9)
        ]
        limited = logic.skill_gap(student, many_jobs)
        kubernetes = next(item for item in limited if item['skill'] == 'Kubernetes')
        self.assertEqual(len(limited), 8)
        self.assertEqual((kubernetes['job_count'], len(kubernetes['job_titles'])), (4, 3))

    def test_student_skill_gap_endpoint_only_uses_open_department_jobs(self):
        token = self.login('swara@example.com', 'student123')
        student = Student.objects.get(user__username='swara@example.com')
        student.department = 'IT'
        student.skills = [{'n': 'Python'}, {'n': 'HTML'}]
        student.save()
        company = Company.objects.first()
        today = timezone.localdate()
        Job.objects.filter(deadline__gte=today).update(deadline=today - datetime.timedelta(days=1))
        for title, departments, skills, deadline in (
            ('Skill Gap Open Novel', ['IT'], ['Python', 'HTML', 'SkillGapNovelXYZ', 'CSS'], today),
            ('Skill Gap Other Dept', ['Mechanical'], ['SkillGapNovelXYZ'], today + datetime.timedelta(days=5)),
            ('Skill Gap Expired', ['IT'], ['SkillGapNovelXYZ'], today - datetime.timedelta(days=1)),
        ):
            Job.objects.create(title=title, company=company, location='Pune', deadline=deadline,
                               departments=departments, skills=skills)

        response = self.req('get', '/student/skill-gap', token=token)
        self.assertEqual(response.status_code, 200, response.content)
        novel = next(item for item in response.json()['skills'] if item['skill'] == 'SkillGapNovelXYZ')
        self.assertEqual(novel['job_count'], 1)
        self.assertEqual(novel['job_titles'], ['Skill Gap Open Novel'])
        self.assertEqual(novel['more_jobs'], 1)
        self.assertEqual(self.req('get', '/student/skill-gap').status_code, 401)

    def test_applicant_ranking_order_ties_and_empty_job(self):
        company = Company.objects.first()
        job = Job.objects.create(
            title='Ranking Test Job', company=company, location='Pune',
            deadline=timezone.localdate() + datetime.timedelta(days=10),
            departments=['IT'], skills=['Python', 'SQL'], min_percentage=70,
        )

        def applicant(name, *, skills, percentage, p10, p12, backlogs):
            user = User.objects.create_user(username=name.lower().replace(' ', '.'), password='test1234',
                                            first_name=name.split()[0], last_name=' '.join(name.split()[1:]))
            student = Student.objects.create(
                user=user, department='IT', skills=[{'n': skill} for skill in skills],
                score_type='Percentage', score=percentage, p10=p10, p12=p12, backlogs=backlogs,
            )
            return Application.objects.create(student=student, job=job)

        best = applicant('Best Candidate', skills=['Python', 'SQL'], percentage=90, p10=90, p12=90, backlogs=0)
        Project.objects.create(student=best.student, name='Placement portal')
        Certification.objects.create(student=best.student, name='Python certification')
        applicant('Tie Alpha', skills=['Python'], percentage=70, p10=80, p12=80, backlogs=1)
        applicant('Tie Beta', skills=['Python'], percentage=70, p10=80, p12=80, backlogs=1)
        ranked = logic.rank_applicants(job)
        self.assertEqual([item['student_name'] for item in ranked],
                         ['Best Candidate', 'Tie Alpha', 'Tie Beta'])
        self.assertEqual(ranked[1]['score'], ranked[2]['score'])
        self.assertEqual(ranked[0]['breakdown'], {
            'skills': 50, 'graduation': 25, 'school': 9, 'backlogs': 10, 'portfolio': 2,
        })
        self.assertEqual(ranked[0]['score'], 96)

        empty_job = Job.objects.create(
            title='No Applicants Job', company=company, location='Remote',
            deadline=timezone.localdate() + datetime.timedelta(days=10),
            departments=['IT'], skills=['Go'],
        )
        self.assertEqual(logic.rank_applicants(empty_job), [])

    def test_admin_applicant_ranking_endpoint(self):
        admin = self.login('admin@careertrack.com', 'admin123', 'admin')
        job = Job.objects.first()
        response = self.req('get', f'/admin/jobs/{job.pk}/ranking', token=admin)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertIn('rankings', response.json())
        self.assertEqual(self.req('get', f'/admin/jobs/{job.pk}/ranking').status_code, 401)
        student = self.login('swara@example.com', 'student123')
        self.assertEqual(self.req('get', f'/admin/jobs/{job.pk}/ranking', token=student).status_code, 403)

    def test_ranked_shortlist_uses_status_history_and_skips_changed_apps(self):
        admin = self.login('admin@careertrack.com', 'admin123', 'admin')
        job = Job.objects.first()
        applications = []
        for username, status in (('rankapplied@example.com', 'Applied'), ('rankselected@example.com', 'Selected')):
            user = User.objects.create_user(username=username, password='test1234', first_name=username.split('@')[0])
            student = Student.objects.create(user=user)
            application = Application.objects.create(student=student, job=job, status=status)
            StatusEvent.objects.create(application=application, status=status)
            applications.append(application)
        student = applications[0].student
        notices_before = Notification.objects.filter(student=student).count()

        response = self.req('post', '/admin/applications/bulk', {
            'ids': [application.pk for application in applications],
            'status': 'Shortlisted', 'from_status': 'Applied', 'job': job.pk,
        }, admin)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual((response.json()['updated'], response.json()['skipped']), (1, 1))
        applications[0].refresh_from_db()
        applications[1].refresh_from_db()
        self.assertEqual((applications[0].status, applications[1].status), ('Shortlisted', 'Selected'))
        self.assertEqual(list(applications[0].events.order_by('date', 'id').values_list('status', flat=True)),
                         ['Applied', 'Shortlisted'])
        self.assertEqual(Notification.objects.filter(student=student).count(), notices_before + 1)

    def test_resume_required_to_apply(self):
        s = Student.objects.get(user__username='swara@example.com'); s.resume = ''; s.save()
        t = self.login('swara@example.com', 'student123')
        r = self.req('post', '/student/applications', {'job': Job.objects.get(title='Software Engineer').id}, t)
        self.assertIn('resume', r.json()['error'])

    def test_certification_image_upload_update_and_remove(self):
        token = self.login('swara@example.com', 'student123')
        with tempfile.TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
            profile = self.req('put', '/student/profile', {'ce': [{'n': 'Cloud Fundamentals', 'o': 'Example Academy', 'y': '2026'}]}, token).json()['me']
            cert_data = profile['ce'][0]
            cert = Certification.objects.get(pk=cert_data['id'])
            upload = self.client.post(
                f'/api/student/certifications/{cert.pk}/image',
                {'file': SimpleUploadedFile('certificate.png', b'\x89PNG\r\n\x1a\ncertificate image')},
                HTTP_AUTHORIZATION=f'Bearer {token}',
            )
            self.assertEqual(upload.status_code, 200, upload.content)
            self.assertIn('/media/certificates/', upload.json()['me']['ce'][0]['img'])
            cert.refresh_from_db()
            image_name = cert.image.name

            updated = self.req('put', '/student/profile', {'ce': [{'id': cert.pk, 'n': 'Cloud Foundations', 'o': 'Example Academy', 'y': '2026'}]}, token)
            self.assertEqual(updated.status_code, 200, updated.content)
            cert.refresh_from_db()
            self.assertEqual(cert.image.name, image_name)
            self.assertEqual(cert.name, 'Cloud Foundations')

            invalid = self.client.post(
                f'/api/student/certifications/{cert.pk}/image',
                {'file': SimpleUploadedFile('certificate.exe', b'not an image')},
                HTTP_AUTHORIZATION=f'Bearer {token}',
            )
            self.assertEqual(invalid.status_code, 400)
            invalid_image = self.client.post(
                f'/api/student/certifications/{cert.pk}/image',
                {'file': SimpleUploadedFile('certificate.png', b'not actually a png')},
                HTTP_AUTHORIZATION=f'Bearer {token}',
            )
            self.assertEqual(invalid_image.status_code, 400)
            removed = self.client.delete(f'/api/student/certifications/{cert.pk}/image', HTTP_AUTHORIZATION=f'Bearer {token}')
            self.assertEqual(removed.status_code, 200, removed.content)
            cert.refresh_from_db()
            self.assertFalse(cert.image)

    def test_project_and_certificate_details_and_uploads(self):
        token = self.login('swara@example.com', 'student123')
        with tempfile.TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
            profile = self.req('put', '/student/profile', {
                'pr': [{'n': 'Portfolio app', 'ds': 'A student portfolio', 'tk': 'React, Django',
                        'lk': 'https://github.com/example/app', 'demo': 'https://demo.example.com', 'st': 'Draft'}],
                'ce': [{'n': 'Cloud Fundamentals', 'o': 'Example Academy', 'idat': '2026-03-15',
                        'cid': 'CF-2026-001', 'vl': 'https://verify.example.com/CF-2026-001'}],
            }, token).json()['me']
            project_data, cert_data = profile['pr'][0], profile['ce'][0]
            project = Project.objects.get(pk=project_data['id'])
            cert = Certification.objects.get(pk=cert_data['id'])
            self.assertEqual(project.status, 'Draft')
            self.assertEqual(project.demo_link, 'https://demo.example.com')
            self.assertEqual(cert.issue_date, datetime.date(2026, 3, 15))
            self.assertEqual(cert.credential_id, 'CF-2026-001')

            project_upload = self.req(
                'post', f'/student/projects/{project.pk}/thumbnail',
                {'file': SimpleUploadedFile('thumbnail.png', b'\x89PNG\r\n\x1a\nproject thumbnail')},
                token, files=True,
            )
            self.assertEqual(project_upload.status_code, 200, project_upload.content)
            self.assertIn('/media/projects/', project_upload.json()['me']['pr'][0]['thumb'])

            cert_upload = self.req(
                'post', f'/student/certifications/{cert.pk}/file',
                {'file': SimpleUploadedFile('certificate.pdf', b'%PDF-1.4 certificate')},
                token, files=True,
            )
            self.assertEqual(cert_upload.status_code, 200, cert_upload.content)
            self.assertIn('/media/certificates/files/', cert_upload.json()['me']['ce'][0]['file'])

            updated = self.req('put', '/student/profile', {
                'pr': [{'id': project.pk, 'n': 'Portfolio app', 'ds': 'Updated description',
                        'tk': 'React, Django', 'lk': 'https://github.com/example/app',
                        'demo': 'https://demo.example.com', 'st': 'Published'}],
                'ce': [{'id': cert.pk, 'n': 'Cloud Fundamentals', 'o': 'Example Academy',
                        'idat': '2026-03-15', 'cid': 'CF-2026-001',
                        'vl': 'https://verify.example.com/CF-2026-001'}],
            }, token).json()['me']
            project.refresh_from_db()
            cert.refresh_from_db()
            self.assertEqual(project.status, 'Published')
            self.assertTrue(project.thumbnail)
            self.assertTrue(cert.file)
            self.assertEqual(updated['ce'][0]['cid'], 'CF-2026-001')

            invalid_file = self.req(
                'post', f'/student/certifications/{cert.pk}/file',
                {'file': SimpleUploadedFile('certificate.pdf', b'not a PDF')},
                token, files=True,
            )
            self.assertEqual(invalid_file.status_code, 400)
            self.assertEqual(self.req('delete', f'/student/projects/{project.pk}/thumbnail', token=token).status_code, 200)
            self.assertEqual(self.req('delete', f'/student/certifications/{cert.pk}/file', token=token).status_code, 200)
            project.refresh_from_db()
            cert.refresh_from_db()
            self.assertFalse(project.thumbnail)
            self.assertFalse(cert.file)

    def test_invalid_project_update_preserves_existing_projects(self):
        token = self.login('swara@example.com', 'student123')
        saved = self.req('put', '/student/profile', {'pr': [{'n': 'Portfolio project', 'lk': 'https://example.com'}]}, token)
        self.assertEqual(saved.status_code, 200, saved.content)
        project = Project.objects.get(student__user__username='swara@example.com')

        invalid = self.req('put', '/student/profile', {'pr': [{'n': 'Portfolio project', 'lk': 'javascript:alert(1)'}]}, token)
        self.assertEqual(invalid.status_code, 400)
        project.refresh_from_db()
        self.assertEqual(project.name, 'Portfolio project')
        self.assertEqual(project.link, 'https://example.com')

    def test_one_offer_policy(self):
        at = self.login('admin@careertrack.com', 'admin123', 'admin')
        rahul = Student.objects.get(user__username='rahul@college.com')           # already selected at Google (8 LPA)
        low = Job.objects.get(title='System Engineer')                           # 6 LPA < 8 x 1.5
        a = Application.objects.create(student=rahul, job=low)
        r = self.req('put', f'/admin/applications/{a.id}', {'status': 'Selected'}, at)
        self.assertEqual(r.status_code, 409, r.content)
        self.assertEqual(self.req('put', '/admin/policy', {'one': False, 'dream': 1.5}, at).status_code, 200)
        self.assertEqual(self.req('put', f'/admin/applications/{a.id}', {'status': 'Selected'}, at).status_code, 200)
        self.assertTrue(Notification.objects.filter(student=rahul, text__contains='is now Selected').exists())

    def test_admin_crud_and_notify(self):
        at = self.login('admin@careertrack.com', 'admin123', 'admin')
        boot = self.req('get', '/admin/bootstrap', token=at).json()
        self.assertEqual(len(boot['st']), 12)
        job = {'t': 'QA Engineer', 'c': boot['cos'][0]['id'], 'l': 'Pune', 'ty': 'Full Time', 'pk': '4 - 5 LPA', 'min': 55, 'mb': 1, 'm10': 0, 'm12': 0,
               'sk': ['SQL', 'Python'], 'd': ['Computer Engineering', 'IT'], 'cat': 'IT & Software', 'dl': (timezone.localdate() + datetime.timedelta(days=10)).isoformat(), 'ds': 'x'}
        r = self.req('post', '/admin/jobs', job, at)
        self.assertEqual(r.status_code, 200, r.content)
        self.assertGreater(r.json()['notified'], 0)
        posted_job = Job.objects.get(pk=r.json()['id'])
        announcement = Notification.objects.filter(job=posted_job, kind='job_announcement')
        self.assertEqual(announcement.count(), r.json()['notified'])
        self.assertTrue(announcement.first().text.startswith(
            f'New job: {posted_job.title} at {posted_job.company.name}, apply before '
        ))
        manual = self.req('post', f'/admin/jobs/{posted_job.pk}/notify', {}, at)
        self.assertEqual(manual.status_code, 200, manual.content)
        self.assertEqual(manual.json()['notified'], 0)
        self.assertEqual(announcement.count(), r.json()['notified'])
        self.assertEqual(self.req('post', '/admin/jobs', {**job, 'd': []}, at).status_code, 400)
        self.assertEqual(self.req('delete', f"/admin/jobs/{r.json()['id']}", token=at).status_code, 200)
        self.assertEqual(self.req('get', '/admin/bootstrap').status_code, 401)
        st = self.login('swara@example.com', 'student123')
        self.assertEqual(self.req('get', '/admin/bootstrap', token=st).status_code, 403)          # students cannot use admin API

    def test_manual_job_notify_skips_legacy_job_notice(self):
        admin = self.login('admin@careertrack.com', 'admin123', 'admin')
        student = Student.objects.get(user__username='swara@example.com')
        student.department = 'IT'
        student.skills = []
        student.save()
        job = Job.objects.create(
            title='Legacy Notice Job', company=Company.objects.first(), location='Pune',
            deadline=timezone.localdate() + datetime.timedelta(days=5),
            departments=['IT'], skills=[],
        )
        legacy = Notification.objects.create(
            student=student,
            text=f'New job opportunity: {job.title} at {job.company.name}. Apply before {job.deadline:%d %b %Y}',
        )
        notice_count = Notification.objects.filter(student=student).count()

        response = self.req('post', f'/admin/jobs/{job.pk}/notify', {}, admin)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(Notification.objects.filter(student=student).count(), notice_count)
        self.assertIsNone(Notification.objects.filter(student=student, job=job).first())
        self.assertTrue(Notification.objects.filter(pk=legacy.pk).exists())

    def test_password_reset_and_public(self):
        r = self.req('post', '/auth/forgot', {'email': 'swara@example.com'}).json()
        self.assertEqual(self.req('post', '/auth/reset', {'email': 'swara@example.com', 'code': r['dev_code'], 'password': 'NewPass99'}).status_code, 200)
        self.login('swara@example.com', 'NewPass99')
        o = self.req('get', '/public/overview').json()
        self.assertEqual(o['stats']['cos'], 8)
        self.assertEqual(self.req('post', '/public/contact', {'name': 'A', 'email': 'a@b.com', 'message': 'Hi'}).status_code, 200)

    def test_dashboard_interviews_in_bootstrap(self):
        d = self.req('get', '/student/bootstrap', token=self.login('swara@example.com', 'student123')).json()
        self.assertEqual(len(d['iv']), 2)
        self.assertTrue({i['a'] for i in d['iv']} <= {a['id'] for a in d['apps']})    # only her own applications
        email = Student.objects.exclude(user__username='swara@example.com').first().user.username
        other = self.req('get', '/student/bootstrap', token=self.login(email, 'student123')).json()
        self.assertEqual(other['iv'], [])

    def test_application_stages_and_admin_scheduled_interview(self):
        admin = self.login('admin@careertrack.com', 'admin123', 'admin')
        student = self.login('swara@example.com', 'student123')
        app = Application.objects.filter(student__user__username='swara@example.com').exclude(
            status__in=('Rejected', 'Closed')).first()
        self.assertIsNotNone(app)
        review = self.req('put', f'/admin/applications/{app.pk}', {'status': 'In Review'}, admin)
        self.assertEqual(review.status_code, 200, review.content)
        shortlist = self.req('put', f'/admin/applications/{app.pk}', {'status': 'Shortlisted'}, admin)
        self.assertEqual(shortlist.status_code, 200, shortlist.content)
        scheduled = timezone.now() + datetime.timedelta(days=2)
        notices_before = Notification.objects.filter(student=app.student).count()
        interview = self.req('post', f'/admin/applications/{app.pk}/interviews', {
            'at': scheduled.isoformat(), 'r': 'Technical Round', 'md': 'Online', 'lc': 'https://meet.example.com/round'
        }, admin)
        self.assertEqual(interview.status_code, 200, interview.content)
        added_round = self.req('post', f'/admin/applications/{app.pk}/interviews', {
            'at': (scheduled + datetime.timedelta(days=1)).isoformat(), 'r': 'HR Round',
            'md': 'Online', 'lc': 'https://meet.example.com/hr',
        }, admin)
        self.assertEqual(added_round.status_code, 200, added_round.content)
        app.refresh_from_db()
        self.assertEqual(app.status, 'Interview')
        self.assertEqual(Notification.objects.filter(student=app.student).count(), notices_before + 2)
        history = list(app.events.order_by('date').values_list('status', flat=True))
        self.assertEqual(history[-3:], ['In Review', 'Shortlisted', 'Interview'])
        student_boot = self.req('get', '/student/bootstrap', token=student).json()
        visible_app = next(a for a in student_boot['apps'] if a['id'] == app.pk)
        self.assertEqual(visible_app['st'], 'Interview')
        visible_rounds = {i['r'] for i in student_boot['iv'] if i['a'] == app.pk}
        self.assertTrue({'Technical Round', 'HR Round'} <= visible_rounds)
        selected = self.req('put', f'/admin/applications/{app.pk}', {'status': 'Selected'}, admin)
        self.assertEqual(selected.status_code, 200, selected.content)
        closed = self.req('put', f'/admin/applications/{app.pk}', {'status': 'Closed'}, admin)
        self.assertEqual(closed.status_code, 200, closed.content)
        closed_app = next(a for a in self.req('get', '/student/bootstrap', token=student).json()['apps'] if a['id'] == app.pk)
        self.assertEqual(closed_app['st'], 'Closed')
        self.assertEqual(closed_app['h'][-1]['st'], 'Closed')

    def test_admin_scheduled_rounds_are_visible_to_recruiter(self):
        admin = self.login('admin@careertrack.com', 'admin123', 'admin')
        recruiter_token = self.login('recruiter@infosys.com', 'recruiter123', 'recruiter')
        recruiter = Recruiter.objects.get(user__username='recruiter@infosys.com')
        app = Application.objects.filter(student__user__username='swara@example.com', job__company=recruiter.company).exclude(
            status__in=('Rejected', 'Closed')).first()
        self.assertIsNotNone(app)
        notices_before = RecruiterNotification.objects.filter(recruiter=recruiter).count()

        for round_name in ('Admin Technical Round', 'Admin HR Round'):
            response = self.req('post', f'/admin/applications/{app.pk}/interviews', {
                'at': (timezone.now() + datetime.timedelta(days=2)).isoformat(),
                'r': round_name, 'md': 'Online', 'lc': 'https://meet.example.com/round',
            }, admin)
            self.assertEqual(response.status_code, 200, response.content)

        self.assertEqual(RecruiterNotification.objects.filter(recruiter=recruiter).count(), notices_before + 2)
        recruiter_boot = self.req('get', '/recruiter/bootstrap', token=recruiter_token).json()
        visible_rounds = {i['r'] for i in recruiter_boot['iv'] if i['a'] == app.pk}
        self.assertTrue({'Admin Technical Round', 'Admin HR Round'} <= visible_rounds)
        self.assertTrue(any('Admin Technical Round scheduled' in n['t'] for n in recruiter_boot['na']))
        self.assertTrue(any('Admin HR Round scheduled' in n['t'] for n in recruiter_boot['na']))

    def test_interview_signal_notifies_only_when_created(self):
        student = Student.objects.get(user__username='swara@example.com')
        application = student.applications.first()
        before = Notification.objects.filter(student=student).count()
        interview = Interview.objects.create(
            application=application, scheduled=timezone.now() + datetime.timedelta(days=2),
            round_name='Signal Round', mode='Online',
        )
        self.assertEqual(Notification.objects.filter(student=student).count(), before + 1)
        self.assertTrue(Notification.objects.filter(
            student=student, text__contains='Signal Round scheduled',
        ).exists())
        interview.location = 'Updated meeting link'
        interview.save()
        self.assertEqual(Notification.objects.filter(student=student).count(), before + 1)

    def test_deadline_reminders_are_eligible_unapplied_and_idempotent(self):
        today = timezone.localdate()
        Job.objects.all().update(deadline=today + datetime.timedelta(days=10))
        company = Company.objects.first()
        student = Student.objects.get(user__username='swara@example.com')
        student.department = 'IT'
        student.skills = []
        student.save()
        expiring_jobs = [
            Job.objects.create(
                title=f'Reminder Job {offset}', company=company, location='Pune',
                deadline=today + datetime.timedelta(days=offset),
                departments=['IT'], skills=[],
            )
            for offset in (0, 2, 3)
        ]
        applied_student = Student.objects.exclude(pk=student.pk).filter(status='Active', onboarded=True).first()
        self.assertIsNotNone(applied_student)
        Application.objects.create(student=applied_student, job=expiring_jobs[0])

        from django.core.management import call_command
        out = io.StringIO()
        call_command('send_deadline_reminders', stdout=out)
        reminders = Notification.objects.filter(kind='deadline_reminder')
        self.assertGreater(reminders.count(), 0)
        self.assertFalse(reminders.filter(job=expiring_jobs[2]).exists())
        self.assertFalse(reminders.filter(job=expiring_jobs[0], student=applied_student).exists())
        self.assertTrue(reminders.filter(job=expiring_jobs[0], student=student).exists())
        self.assertIn('Sent ', out.getvalue())
        first_count = reminders.count()

        call_command('send_deadline_reminders', stdout=io.StringIO())
        self.assertEqual(Notification.objects.filter(kind='deadline_reminder').count(), first_count)

    def test_job_detail_fields_and_company_profile(self):
        at, c = self.login('admin@careertrack.com', 'admin123', 'admin'), Company.objects.first()
        today = timezone.localdate()
        job = {'t': 'QA Engineer', 'c': c.id, 'l': 'Pune', 'ty': 'Internship', 'pk': '3 - 4 LPA', 'cat': 'IT & Software', 'min': 55, 'mb': 1,
               'sk': ['Testing'], 'dl': str(today + datetime.timedelta(days=20)), 'ds': 'Test the product\nWrite test plans', 'd': ['IT'],
               'sd': str(today), 'ivd': str(today + datetime.timedelta(days=30)), 'ex': '0 - 1 Year', 'ql': 'B.E / B.Tech',
               'bn': 'Health insurance\n\nFlexible hours', 'hl': 'Featured'}
        r = self.req('post', '/admin/jobs', job, at)
        self.assertEqual(r.status_code, 200, r.content)
        j = Job.objects.get(pk=r.json()['id'])
        self.assertEqual((j.benefits, j.highlight, j.experience, j.job_type), (['Health insurance', 'Flexible hours'], 'Featured', '0 - 1 Year', 'Internship'))
        self.assertEqual(self.req('post', '/admin/jobs', {**job, 'sd': str(today + datetime.timedelta(days=40))}, at).status_code, 400)   # starts after deadline
        self.assertEqual(self.req('put', f'/admin/jobs/{j.id}', {**job, 'hl': 'Nonsense', 'ivd': ''}, at).status_code, 200)
        j.refresh_from_db(); self.assertEqual((j.highlight, j.interview_date), ('', None))
        self.assertEqual(self.req('put', f'/admin/companies/{c.id}', {'n': c.name, 'tg': 'Hello', 'ab': 'About us', 'em': '1L+', 'ct': '10+'}, at).status_code, 200)
        d = self.req('get', '/student/bootstrap', token=self.login('swara@example.com', 'student123')).json()
        sj = next(x for x in d['jobs'] if x['id'] == j.id)
        self.assertEqual((sj['ex'], sj['ql'], sj['bn'], sj['ivd']), ('0 - 1 Year', 'B.E / B.Tech', ['Health insurance', 'Flexible hours'], ''))
        self.assertEqual(sj['sd'], str(today))
        sc = next(x for x in d['cos'] if x['id'] == c.id)
        self.assertEqual((sc['tg'], sc['ab'], sc['em'], sc['ct']), ('Hello', 'About us', '1L+', '10+'))
        self.assertIn('pl', d)

    def test_company_logo_upload_rules(self):
        at, c = self.login('admin@careertrack.com', 'admin123', 'admin'), Company.objects.first()
        with tempfile.TemporaryDirectory() as tmp, override_settings(MEDIA_ROOT=tmp):
            bad = self.req('post', f'/admin/companies/{c.id}/logo', {'file': SimpleUploadedFile('x.txt', b'hi')}, at, files=True)
            self.assertEqual(bad.status_code, 400)
            ok = self.req('post', f'/admin/companies/{c.id}/logo', {'file': SimpleUploadedFile('logo.png', b'\x89PNG\r\n\x1a\n' + b'0' * 50)}, at, files=True)
            self.assertEqual(ok.status_code, 200, ok.content)
            self.assertTrue(ok.json()['co']['lg'].endswith('.png'))
            self.assertEqual(self.req('delete', f'/admin/companies/{c.id}/logo', token=at).json()['co']['lg'], '')

    def test_saved_jobs_toggle(self):
        tok, j = self.login('swara@example.com', 'student123'), Job.objects.first()
        self.assertEqual(self.req('post', '/student/saved', {'job': j.id, 'on': True}, tok).status_code, 200)
        self.req('post', '/student/saved', {'job': j.id, 'on': True}, tok)                     # saving twice keeps one row
        self.assertEqual(SavedJob.objects.filter(job=j).count(), 1)
        self.assertEqual(self.req('get', '/student/bootstrap', token=tok).json()['sv'], [j.id])
        other = self.login('rahul@college.com', 'student123')
        self.assertEqual(self.req('get', '/student/bootstrap', token=other).json()['sv'], [])
        self.req('post', '/student/saved', {'job': j.id, 'on': False}, tok)
        self.assertEqual(SavedJob.objects.count(), 0)
        self.assertEqual(self.req('post', '/student/saved', {'job': 99999, 'on': True}, tok).status_code, 404)

    def test_resource_admin_crud_student_visibility_and_open_tracking(self):
        admin = self.login('admin@careertrack.com', 'admin123', 'admin')
        student = self.login('swara@example.com', 'student123')
        payload = {'t': 'Resume Writing Guide', 'ds': 'Build a clear, recruiter-friendly resume.',
                   'cat': 'Resume Templates', 'ty': 'Guide', 'tags': ['Resume', 'Career'],
                   'url': 'https://example.com/resume-guide', 'st': 'Published'}
        created = self.req('post', '/admin/resources', payload, admin)
        self.assertEqual(created.status_code, 200, created.content)
        resource_id = created.json()['id']
        draft = self.req('post', '/admin/resources', {**payload, 't': 'Interview Notes', 'st': 'Draft'}, admin)
        self.assertEqual(draft.status_code, 200, draft.content)
        admin_boot = self.req('get', '/admin/bootstrap', token=admin).json()
        self.assertEqual({r['id'] for r in admin_boot['resources']}, {resource_id, draft.json()['id']})
        student_boot = self.req('get', '/student/bootstrap', token=student).json()
        self.assertEqual([r['id'] for r in student_boot['resources']], [resource_id])
        opened = self.req('post', f'/student/resources/{resource_id}/open', {}, student)
        self.assertEqual(opened.status_code, 200, opened.content)
        self.assertEqual(opened.json()['url'], payload['url'])
        self.assertEqual(CareerResource.objects.get(pk=resource_id).downloads, 1)
        self.assertEqual(self.req('post', f'/student/resources/{draft.json()["id"]}/open', {}, student).status_code, 404)
        updated = self.req('put', f'/admin/resources/{resource_id}',
                           {**payload, 't': 'Updated Resume Guide', 'cat': 'Career Guides'}, admin)
        self.assertEqual(updated.status_code, 200, updated.content)
        self.assertEqual(CareerResource.objects.get(pk=resource_id).title, 'Updated Resume Guide')
        multipart_updated = self.multipart_put(f'/admin/resources/{resource_id}',
                                               {**payload, 't': 'Multipart Resume Guide'}, admin)
        self.assertEqual(multipart_updated.status_code, 200, multipart_updated.content)
        self.assertEqual(CareerResource.objects.get(pk=resource_id).title, 'Multipart Resume Guide')
        self.assertEqual(self.req('delete', f'/admin/resources/{draft.json()["id"]}', token=admin).status_code, 200)
        self.assertEqual(self.req('post', '/admin/resources', payload, student).status_code, 403)
        self.assertEqual(self.req('post', f'/student/resources/{resource_id}/open', {}, admin).status_code, 403)
        self.assertEqual(self.req('get', '/admin/bootstrap').status_code, 401)

    def test_resource_upload_validation_and_removal(self):
        admin = self.login('admin@careertrack.com', 'admin123', 'admin')
        payload = {'t': 'Aptitude Practice Set', 'ds': 'Practice questions.', 'cat': 'Study Material',
                   'ty': 'Study Material', 'tags': 'Math, Aptitude', 'st': 'Published'}
        with tempfile.TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
            invalid = self.req('post', '/admin/resources', {**payload, 'file': SimpleUploadedFile('set.pdf', b'not a PDF')}, admin, files=True)
            self.assertEqual(invalid.status_code, 400)
            uploaded = self.req('post', '/admin/resources', {**payload, 'file': SimpleUploadedFile('set.pdf', b'%PDF-1.4 practice set')}, admin, files=True)
            self.assertEqual(uploaded.status_code, 200, uploaded.content)
            resource = CareerResource.objects.get(pk=uploaded.json()['id'])
            self.assertTrue(resource.file.name.endswith('.pdf'))
            updated = self.multipart_put(f'/admin/resources/{resource.pk}',
                                         {**payload, 't': 'Updated Aptitude Practice Set',
                                          'file': SimpleUploadedFile('updated.pdf', b'%PDF-1.4 updated practice set')},
                                         admin)
            self.assertEqual(updated.status_code, 200, updated.content)
            resource.refresh_from_db()
            self.assertEqual(resource.title, 'Updated Aptitude Practice Set')
            self.assertTrue(resource.file.name.endswith('.pdf'))
            student = self.login('swara@example.com', 'student123')
            opened = self.req('post', f'/student/resources/{resource.pk}/open', {}, student)
            self.assertEqual(opened.status_code, 200, opened.content)
            self.assertIn('/media/resources/', opened.json()['url'])
            self.assertEqual(self.req('put', f'/admin/resources/{resource.pk}',
                                      {**payload, 'url': 'javascript:alert(1)'}, admin).status_code, 400)
            self.assertEqual(self.req('put', f'/admin/resources/{resource.pk}',
                                      {**payload, 'url': 'https://example.com', 'removeFile': '1'}, admin).status_code, 200)
            resource.refresh_from_db()
            self.assertFalse(resource.file)
            self.assertEqual(resource.external_url, 'https://example.com')
            empty_draft = self.req('post', '/admin/resources',
                                   {**payload, 't': 'Empty draft', 'url': '', 'st': 'Draft'}, admin)
            self.assertEqual(empty_draft.status_code, 200, empty_draft.content)
            long_description = self.req('post', '/admin/resources',
                                        {**payload, 't': 'Long description', 'ds': 'x' * 350, 'st': 'Draft'}, admin)
            self.assertEqual(len(CareerResource.objects.get(pk=long_description.json()['id']).description), 300)
            self.assertEqual(self.req('put', f'/admin/resources/{empty_draft.json()["id"]}',
                                      {**payload, 't': 'Empty draft', 'url': '', 'st': 'Published'}, admin).status_code, 400)
            self.assertEqual(self.req('post', '/admin/resources', {**payload, 'url': '', 'file': ''}, admin).status_code, 400)


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'], DEBUG=True)
class DriveAndStatsTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())
        self.st = self.login('swara@example.com', 'student123')
        self.ad = self.login('admin@careertrack.com', 'admin123', 'admin')

    def req(self, method, path, data=None, token=None):
        h = {'HTTP_AUTHORIZATION': f'Bearer {token}'} if token else {}
        if data is not None:
            return getattr(self.client, method)('/api' + path, json.dumps(data), content_type='application/json', **h)
        return getattr(self.client, method)('/api' + path, **h)

    def login(self, email, pw, role='student'):
        return self.req('post', '/auth/login', {'email': email, 'password': pw, 'role': role}).json()['token']

    def payload(self, **over):
        d = {'c': Company.objects.first().id, 't': 'Mock Interview Day', 'dt': (timezone.localdate() + datetime.timedelta(days=5)).isoformat(),
             'tm': '10:00 AM', 'vn': 'Hall B', 'md': 'On-campus', 'ds': 'Practice rounds', 'd': [], 'rb': ''}
        d.update(over)
        return d

    def test_bootstrap_lists_drives_for_both_roles(self):
        me = self.req('get', '/student/bootstrap', token=self.st).json()
        self.assertTrue(me['dr'] and me['dg'])
        ad = self.req('get', '/admin/bootstrap', token=self.ad).json()
        self.assertEqual(len(ad['dr']), Drive.objects.count())
        self.assertIn('rg', ad['dr'][0])
        self.assertTrue(ad['dreg'])

    def test_admin_creates_drive_and_notifies_eligible_students(self):
        before = Notification.objects.count()
        r = self.req('post', '/admin/drives', self.payload(d=['IT']), self.ad)
        self.assertEqual(r.status_code, 200, r.content)
        drive = Drive.objects.get(title='Mock Interview Day')
        self.assertEqual(Notification.objects.count() - before, r.json()['notified'])
        self.assertTrue(Notification.objects.filter(kind='drive_announcement', text__contains='Mock Interview Day').exists())
        self.assertEqual(self.req('put', f'/admin/drives/{drive.id}', self.payload(t='Renamed'), self.ad).status_code, 200)
        drive.refresh_from_db()
        self.assertEqual(drive.title, 'Renamed')
        self.assertEqual(self.req('delete', f'/admin/drives/{drive.id}', token=self.ad).status_code, 200)

    def test_drive_validation_and_role_guard(self):
        self.assertEqual(self.req('post', '/admin/drives', self.payload(t=''), self.ad).status_code, 400)
        self.assertEqual(self.req('post', '/admin/drives', self.payload(dt='soon'), self.ad).status_code, 400)
        late = (timezone.localdate() + datetime.timedelta(days=30)).isoformat()
        self.assertEqual(self.req('post', '/admin/drives', self.payload(rb=late), self.ad).status_code, 400)
        self.assertEqual(self.req('post', '/admin/drives', self.payload(), self.st).status_code, 403)

    def test_student_register_and_cancel(self):
        self.req('post', '/admin/drives', self.payload(), self.ad)
        drive = Drive.objects.get(title='Mock Interview Day')
        self.assertEqual(self.req('post', f'/student/drives/{drive.id}/register', token=self.st).status_code, 200)
        self.assertEqual(self.req('post', f'/student/drives/{drive.id}/register', token=self.st).status_code, 200)
        self.assertEqual(DriveRegistration.objects.filter(drive=drive).count(), 1)
        self.assertEqual(self.req('delete', f'/student/drives/{drive.id}/register', token=self.st).status_code, 200)
        self.assertEqual(DriveRegistration.objects.filter(drive=drive).count(), 0)

    def test_registration_rules(self):
        student = Student.objects.get(user__username='swara@example.com')
        other = [d for d in ['Computer Engineering', 'IT', 'Electronics', 'Mechanical', 'Civil'] if d != student.department][:1]
        self.req('post', '/admin/drives', self.payload(t='Other dept', d=other), self.ad)
        closed = Drive.objects.create(company=Company.objects.first(), title='Closed', drive_date=timezone.localdate() + datetime.timedelta(days=4),
                                      register_by=timezone.localdate() - datetime.timedelta(days=1))
        wrong = Drive.objects.get(title='Other dept')
        self.assertEqual(self.req('post', f'/student/drives/{wrong.id}/register', token=self.st).status_code, 409)
        self.assertEqual(self.req('post', f'/student/drives/{closed.id}/register', token=self.st).status_code, 409)
        self.assertEqual(self.req('post', '/student/drives/99999/register', token=self.st).status_code, 404)

    def test_cancelling_a_drive_notifies_registered_students(self):
        drive = Drive.objects.filter(registrations__isnull=False).first()
        r = self.req('put', f'/admin/drives/{drive.id}', self.payload(st='Cancelled', c=drive.company_id, t=drive.title), self.ad)
        self.assertEqual(r.status_code, 200, r.content)
        self.assertTrue(Notification.objects.filter(text__contains='has been cancelled').exists())
        me = self.req('get', '/student/bootstrap', token=self.st).json()
        self.assertNotIn(drive.id, [d['id'] for d in me['dr']])

    def test_placement_stats_are_anonymous_and_consistent(self):
        r = self.req('get', '/student/stats', token=self.st)
        self.assertEqual(r.status_code, 200)
        d = r.json()
        self.assertEqual(len(d['depts']), 5)
        self.assertEqual(len(d['monthly']), 6)
        self.assertEqual(sum(x['n'] for x in d['dist']), d['placed'])
        self.assertLessEqual(d['placed'], d['total'])
        self.assertNotIn('@', json.dumps(d))
        self.assertEqual(self.req('get', '/student/stats').status_code, 401)
        self.assertEqual(self.req('get', '/student/stats', token=self.ad).status_code, 403)

    def test_admin_can_reschedule_and_cancel_an_interview(self):
        iv = Interview.objects.first()
        when = (timezone.now() + datetime.timedelta(days=4)).replace(microsecond=0).isoformat()
        r = self.req('put', f'/admin/interviews/{iv.id}', {'at': when, 'r': 'Final round', 'md': 'Online', 'lc': 'meet.example.com/x'}, self.ad)
        self.assertEqual(r.status_code, 200, r.content)
        iv.refresh_from_db()
        self.assertEqual((iv.round_name, iv.mode), ('Final round', 'Online'))
        self.assertTrue(Notification.objects.filter(student=iv.application.student, text__contains='has been updated').exists())
        self.assertEqual(self.req('put', f'/admin/interviews/{iv.id}', {'at': 'x', 'md': 'Online'}, self.ad).status_code, 400)
        self.assertEqual(self.req('put', f'/admin/interviews/{iv.id}', {'at': when, 'md': 'Teleport'}, self.ad).status_code, 400)
        self.assertEqual(self.req('delete', f'/admin/interviews/{iv.id}', token=self.ad).status_code, 200)
        self.assertFalse(Interview.objects.filter(pk=iv.id).exists())
        self.assertTrue(Notification.objects.filter(text__contains='has been cancelled').exists())
        self.assertEqual(self.req('put', '/admin/interviews/99999', {'at': when, 'md': 'Online'}, self.ad).status_code, 404)
        self.assertEqual(self.req('put', f'/admin/interviews/{iv.id}', {'at': when, 'md': 'Online'}, self.st).status_code, 403)

    def test_activity_log_endpoint(self):
        r = self.req('get', '/admin/activity', token=self.ad)
        self.assertEqual(r.status_code, 200)
        self.assertTrue(r.json()['items'])
        self.assertEqual(self.req('get', '/admin/activity', token=self.st).status_code, 403)


def make_docx(lines):
    import zipfile
    body = ''.join(f'<w:p><w:r><w:t>{l}</w:t></w:r></w:p>' for l in lines)
    xml = ('<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
           f'<w:body>{body}</w:body></w:document>')
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w') as z:
        z.writestr('word/document.xml', xml)
    return buf.getvalue()


def make_pdf(lines):
    """A tiny hand-made one-page PDF with real text, so the PDF reader path is tested without extra libraries."""
    stream = 'BT /F1 11 Tf 40 780 Td 14 TL ' + ' '.join(f'({l.replace("(", "[").replace(")", "]")}) Tj T*' for l in lines) + ' ET'
    objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
            f'<< /Length {len(stream)} >>\nstream\n{stream}\nendstream', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
    out, offs = '%PDF-1.4\n', []
    for i, o in enumerate(objs, 1):
        offs.append(len(out)); out += f'{i} 0 obj\n{o}\nendobj\n'
    x = len(out)
    out += f'xref\n0 {len(objs) + 1}\n0000000000 65535 f \n' + ''.join(f'{o:010d} 00000 n \n' for o in offs)
    out += f'trailer\n<< /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{x}\n%%EOF'
    return out.encode('latin-1')


GOOD_RESUME = ['Swara Narkar', 'swara@example.com | +91 98765 43210 | github.com/swara | linkedin.com/in/swara', 'Summary',
               'Final year Computer Engineering student interested in web development', 'Education', 'B.E. Computer Engineering, CGPA 8.2',
               'Skills', 'Python, JavaScript, React, HTML, CSS, SQL, Git, Node.js', 'Projects',
               'Built an e-commerce website used by 200 students with React and Node.js', 'Developed a REST API that reduced response time by 40%',
               'Designed a MySQL database for 5000 records', 'Implemented authentication and deployed the app on AWS',
               'Certifications', 'Full Stack Development - Coursera']


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'], DEBUG=True, MEDIA_ROOT=tempfile.mkdtemp())
class AiFeatureTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())
        self.token = self.client.post('/api/auth/login', json.dumps({'email': 'swara@example.com', 'password': 'student123', 'role': 'student'}),
                                      content_type='application/json').json()['token']
        self.admin = self.client.post('/api/auth/login', json.dumps({'email': 'admin@careertrack.com', 'password': 'admin123', 'role': 'admin'}),
                                      content_type='application/json').json()['token']
        self.me = Student.objects.get(user__username='swara@example.com')

    def get(self, path, token=None, **kw):
        return self.client.get('/api' + path, HTTP_AUTHORIZATION=f'Bearer {token or self.token}', **kw)

    def post(self, path, data=None, token=None):
        return self.client.post('/api' + path, json.dumps(data or {}), content_type='application/json', HTTP_AUTHORIZATION=f'Bearer {token or self.token}')

    def test_recommendations_are_ranked_and_explained(self):
        r = self.get('/student/ai/recommendations?limit=5')
        self.assertEqual(r.status_code, 200)
        items = r.json()['items']
        self.assertTrue(items)
        self.assertLessEqual(len(items), 5)
        self.assertTrue(all(0 <= x['score'] <= 100 for x in items))
        eligible = [x['eligible'] for x in items]
        self.assertEqual(eligible, sorted(eligible, reverse=True), 'eligible jobs must come first')
        applied = set(Application.objects.filter(student=self.me).values_list('job_id', flat=True))
        self.assertFalse(applied & {x['job'] for x in items}, 'jobs already applied to are not recommended')
        self.assertTrue(any(x['reasons'] for x in items))
        self.assertEqual(self.get('/student/ai/recommendations', self.admin).status_code, 403)

    def test_better_skills_raise_the_score(self):
        job = Job.objects.filter(deadline__gte=timezone.localdate()).first()
        from .ai import recommend
        before = {x['job'].id: x['score'] for x in recommend.score_jobs(self.me)}[job.id]
        self.me.skills = self.me.skills + [{'n': k, 'c': 'tech'} for k in job.skills]
        self.me.save()
        after = {x['job'].id: x['score'] for x in recommend.score_jobs(self.me)}[job.id]
        self.assertGreaterEqual(after, before)

    def test_prediction_shape_and_what_if(self):
        d = self.get('/student/ai/prediction').json()
        self.assertTrue(0 <= d['probability'] <= 100)
        self.assertIn(d['band'], ('High', 'Medium', 'Needs work'))
        self.assertIn(d['model']['kind'], ('trained', 'prior'))
        self.assertTrue(all(i['gain'] > 0 for i in d['ideas']))
        self.assertEqual(len(d['features']), 11)

    def test_prediction_rewards_a_stronger_profile(self):
        from .ai import predict
        weak = predict.features(self.me)
        strong = dict(weak, skills=1.0, projects=1.0, certs=1.0, resume=1.0, apps=1.0, match=1.0, reach=1.0, pct=0.9)
        m = predict.model()
        self.assertGreater(predict._p(m, strong), predict._p(m, dict(weak, skills=0, projects=0, certs=0, resume=0, apps=0, match=0, reach=0)))

    def test_prediction_falls_back_to_prior_without_data(self):
        from .ai import predict
        w, b, kind = predict._train([[0.5] * 11] * 3, [0, 1, 0])
        self.assertEqual(kind, 'prior')
        self.assertEqual(w, predict.PRIOR)

    def test_careers_and_skill_market(self):
        items = self.get('/student/ai/careers').json()['items']
        self.assertTrue(items)
        self.assertEqual([x['fit'] for x in items], sorted((x['fit'] for x in items), reverse=True))
        self.assertTrue(all(x['steps'] for x in items))
        m = self.get('/student/ai/skill-market?role=fullstack').json()
        self.assertEqual(m['role']['id'], 'fullstack')
        self.assertTrue(0 <= m['coverage'] <= 100)
        self.assertTrue(m['top'])

    def test_resume_analysis_requires_a_resume(self):
        self.me.resume = ''
        self.me.save()
        self.assertEqual(self.post('/student/ai/resume-analysis').status_code, 409)

    def test_resume_analysis_docx_and_pdf(self):
        from django.core.files.base import ContentFile
        for name, data in (('r.docx', make_docx(GOOD_RESUME)), ('r.pdf', make_pdf(GOOD_RESUME))):
            self.me.resume.save(name, ContentFile(data), save=True)
            r = self.post('/student/ai/resume-analysis')
            self.assertEqual(r.status_code, 200, (name, r.content))
            d = r.json()
            self.assertGreaterEqual(d['score'], 60, name)
            self.assertTrue(d['contact']['email'] and d['contact']['github'], name)
            self.assertTrue(d['sections']['education'] and d['sections']['skills'] and d['sections']['projects'], name)
            self.assertIn('python', d['skills_found'])
            self.assertGreaterEqual(d['stats']['metrics'], 2)
            self.assertEqual(sum(b['max'] for b in d['breakdown']), 100)

    def test_weak_resume_gets_low_score_and_fixes(self):
        from django.core.files.base import ContentFile
        self.me.resume.save('weak.docx', ContentFile(make_docx(['I am a hard working student', 'I like computers'])), save=True)
        d = self.post('/student/ai/resume-analysis').json()
        self.assertLess(d['score'], 40)
        self.assertEqual(d['tips'][0]['level'], 'high')
        self.assertTrue(any('email' in t['text'].lower() for t in d['tips']))

    def test_resume_match_against_a_job(self):
        from django.core.files.base import ContentFile
        self.me.resume.save('r.docx', ContentFile(make_docx(GOOD_RESUME)), save=True)
        job = Job.objects.filter(skills__isnull=False).first()
        d = self.post('/student/ai/resume-analysis', {'job_id': job.id}).json()
        self.assertEqual(d['target']['job'], job.id)
        self.assertTrue(0 <= d['target']['coverage'] <= 100)
        self.assertEqual(self.post('/student/ai/resume-analysis', {'job_id': 99999}).status_code, 404)

    def test_unreadable_resume_is_reported_not_crashed(self):
        from django.core.files.base import ContentFile
        self.me.resume.save('bad.pdf', ContentFile(b'this is not a pdf'), save=True)
        r = self.post('/student/ai/resume-analysis')
        self.assertEqual(r.status_code, 422)
        self.assertIn('error', r.json())


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'], DEBUG=True)
class NotificationChannelTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())
        self.me = Student.objects.get(user__username='swara@example.com')
        self.st = self.login('swara@example.com', 'student123')
        self.ad = self.login('admin@careertrack.com', 'admin123', 'admin')

    def login(self, e, pw, role='student'):
        return self.client.post('/api/auth/login', json.dumps({'email': e, 'password': pw, 'role': role}), content_type='application/json').json()['token']

    def call(self, method, path, data=None, token=None):
        return getattr(self.client, method)('/api' + path, json.dumps(data) if data is not None else '', content_type='application/json', HTTP_AUTHORIZATION=f'Bearer {token or self.st}')

    def test_new_notification_sends_an_email_and_logs_it(self):
        from django.core import mail
        from .models import MessageLog
        MessageLog.objects.all().delete()
        mail.outbox.clear()
        logic.notify(self.me, 'Interview scheduled for Data Analyst at Infosys')
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, [self.me.user.email])
        self.assertIn('Interview', mail.outbox[0].subject)
        log = MessageLog.objects.get(channel='email', status='sent')
        self.assertFalse(log.is_broadcast)

    def test_broadcast_delivery_is_marked_as_shared_audience(self):
        from . import notifier
        from .models import MessageLog, Notification
        MessageLog.objects.all().delete()
        notice = Notification(student=self.me, kind='announcement', text='Campus placement orientation is tomorrow.')
        notifier.dispatch([notice], is_broadcast=True)
        self.assertTrue(MessageLog.objects.filter(student=self.me, is_broadcast=True).exists())

    def test_student_can_turn_email_off_and_sms_needs_a_phone(self):
        from django.core import mail
        r = self.call('put', '/student/notify-settings', {'email': False, 'sms': False})
        self.assertEqual(r.json()['np'], {'email': False, 'sms': False})
        self.me.refresh_from_db()
        before = len(mail.outbox)
        logic.notify(self.me, 'Anything')
        self.assertEqual(len(mail.outbox), before)
        self.me.phone = ''
        self.me.save()
        self.assertEqual(self.call('put', '/student/notify-settings', {'email': True, 'sms': True}).status_code, 400)

    def test_sms_only_for_important_events_and_phone_formats(self):
        from .models import MessageLog
        from . import notifier
        self.me.phone = '98765 43210'
        self.me.save()
        self.call('put', '/student/notify-settings', {'email': False, 'sms': True})
        self.me.refresh_from_db()
        MessageLog.objects.all().delete()
        logic.notify(self.me, 'Profile tip of the week')
        self.assertEqual(MessageLog.objects.filter(channel='sms').count(), 0)
        logic.notify(self.me, 'You are shortlisted for Data Analyst')
        sms = MessageLog.objects.get(channel='sms')
        self.assertEqual(sms.to_addr, '+919876543210')
        self.assertEqual(notifier.phone_number('+14155550123'), '+14155550123')
        self.assertEqual(notifier.phone_number('12345'), '')

    def test_failed_email_is_logged_not_raised(self):
        from .models import MessageLog
        from unittest import mock
        with mock.patch('placement.notifier.send_mail', side_effect=OSError('smtp down')):
            logic.notify(self.me, 'Hello')
        failed = MessageLog.objects.filter(status='failed').first()
        self.assertIsNotNone(failed)
        self.assertIn('smtp down', failed.error)

    def test_admin_notification_centre_test_send_and_broadcast(self):
        r = self.call('get', '/admin/messages', token=self.ad)
        self.assertEqual(r.status_code, 200)
        self.assertEqual(set(r.json()['channels']), {'email', 'sms'})
        before = len(r.json()['inquiries'])
        student_message = self.call('post', '/student/contact', {'topic': 'Applications', 'message': 'Please help me with my application.'}, self.st)
        self.assertEqual(student_message.status_code, 200)
        inbox = self.call('get', '/admin/messages', token=self.ad).json()
        self.assertEqual(len(inbox['inquiries']), before + 1)
        inquiry = inbox['inquiries'][0]
        self.assertIn('Applications', inquiry['message'])
        self.assertEqual(self.call('post', f"/admin/messages/{inquiry['id']}/read", {}, self.ad).status_code, 200)
        self.assertEqual(self.call('post', '/admin/messages/test', {'channel': 'email', 'to': 'qa@example.com'}, self.ad).json()['ok'], True)
        self.assertEqual(self.call('post', '/admin/messages/test', {'channel': 'sms', 'to': 'abc'}, self.ad).status_code, 400)
        n = Notification.objects.count()
        out = self.call('post', '/admin/broadcast', {'text': 'Placement orientation tomorrow at 10 AM', 'departments': ['IT']}, self.ad).json()
        self.assertGreater(out['sent'], 0)
        self.assertEqual(Notification.objects.count() - n, out['sent'])
        self.assertEqual(self.call('post', '/admin/broadcast', {'text': 'hi'}, self.ad).status_code, 400)
        self.assertEqual(self.call('post', '/admin/broadcast', {'text': 'Placement orientation'}, self.st).status_code, 403)

    def test_drive_and_job_notices_also_go_out_by_email(self):
        from django.core import mail
        before = len(mail.outbox)
        payload = {'c': Company.objects.first().id, 't': 'Hiring day', 'dt': (timezone.localdate() + datetime.timedelta(days=6)).isoformat(), 'd': []}
        n = self.call('post', '/admin/drives', payload, self.ad).json()['notified']
        self.assertGreater(n, 0)
        self.assertGreaterEqual(len(mail.outbox) - before, n)


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'], DEBUG=True)
class AptitudeTestTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())
        self.st = self.login('swara@example.com', 'student123')
        self.ad = self.login('admin@careertrack.com', 'admin123', 'admin')
        self.me = Student.objects.get(user__username='swara@example.com')
        self.test = AptitudeTest.objects.get(title='General Aptitude Test')

    def login(self, e, pw, role='student'):
        return self.client.post('/api/auth/login', json.dumps({'email': e, 'password': pw, 'role': role}), content_type='application/json').json()['token']

    def call(self, method, path, data=None, token=None):
        return getattr(self.client, method)('/api' + path, json.dumps(data) if data is not None else '', content_type='application/json', HTTP_AUTHORIZATION=f'Bearer {token or self.st}')

    def start(self, test=None):
        return self.call('post', f'/student/tests/{(test or self.test).id}/start')

    def test_list_start_hides_answers_and_resumes(self):
        items = self.call('get', '/student/tests').json()['items']
        row = next(x for x in items if x['id'] == self.test.id)
        remaining = self.test.max_attempts - AptitudeAttempt.objects.filter(test=self.test, student=self.me).count()
        self.assertEqual((row['nq'], row['left'], row['win']), (16, remaining, 'open'))
        d = self.start().json()
        self.assertEqual(len(d['questions']), 16)
        self.assertNotIn('ans', json.dumps(d['questions']))
        again = self.start().json()
        self.assertEqual(again['attempt'], d['attempt'])
        self.assertEqual([q['id'] for q in again['questions']], [q['id'] for q in d['questions']])
        self.assertTrue(0 < d['left'] <= 25 * 60)

    def test_grading_with_negative_marking_and_sections(self):
        d = self.start().json()
        qs = {q.id: q for q in self.test.questions.all()}
        ids = [q['id'] for q in d['questions']]
        answers = {}
        for qid in ids[:6]:
            answers[str(qid)] = qs[qid].answer                           # 6 correct
        for qid in ids[6:10]:
            answers[str(qid)] = (qs[qid].answer + 1) % len(qs[qid].options)    # 4 wrong, 6 skipped
        r = self.call('post', f"/student/attempts/{d['attempt']}/submit", {'answers': answers}).json()['attempt']
        self.assertEqual((r['ok'], r['no'], r['sk']), (6, 4, 6))
        self.assertEqual(r['sc'], 6 - 4 * 0.25)
        self.assertEqual(r['pc'], round(5 / 16 * 100))
        self.assertFalse(r['passed'])
        res = self.call('get', f"/student/attempts/{d['attempt']}/result").json()
        self.assertEqual(len(res['review']), 16)
        self.assertEqual(sum(s['tt'] for s in res['sections']), 16)
        self.assertTrue(all('ans' in x for x in res['review']))

    def test_result_is_hidden_until_submitted_and_private(self):
        d = self.start().json()
        self.assertEqual(self.call('get', f"/student/attempts/{d['attempt']}/result").status_code, 409)
        other = self.login('rahul@college.edu', 'student123') if User.objects.filter(username='rahul@college.edu').exists() else None
        if other:
            self.assertEqual(self.call('get', f"/student/attempts/{d['attempt']}/result", token=other).status_code, 404)
        self.assertEqual(self.call('get', f"/student/attempts/{d['attempt']}/result", token=self.ad).status_code, 403)

    def test_attempt_limit_and_closed_window(self):
        remaining = self.test.max_attempts - AptitudeAttempt.objects.filter(test=self.test, student=self.me).count()
        for _ in range(remaining):
            d = self.start().json()
            self.call('post', f"/student/attempts/{d['attempt']}/submit", {'answers': {}})
        self.assertEqual(self.start().status_code, 409)
        t2 = AptitudeTest.objects.get(title='Technical Fundamentals')
        t2.closes = timezone.now() - datetime.timedelta(hours=1)
        t2.save()
        self.assertEqual(self.start(t2).status_code, 409)
        t2.closes, t2.opens = None, timezone.now() + datetime.timedelta(hours=1)
        t2.save()
        self.assertEqual(self.start(t2).status_code, 409)

    def test_autosave_then_expiry_grades_saved_answers(self):
        d = self.start().json()
        q = d['questions'][0]
        right = AptitudeQuestion.objects.get(pk=q['id']).answer
        self.call('post', f"/student/attempts/{d['attempt']}/save", {'answers': {str(q['id']): right, '999999': 1, str(d['questions'][1]['id']): 99}, 'tabs': 2})
        a = AptitudeAttempt.objects.get(pk=d['attempt'])
        self.assertEqual(a.answers, {str(q['id']): right})
        self.assertEqual(a.tab_switches, 2)
        a.started = timezone.now() - datetime.timedelta(minutes=40)
        a.save()
        res = self.call('get', f"/student/attempts/{d['attempt']}/result").json()
        self.assertEqual(res['attempt']['ok'], 1)
        late = self.call('post', f"/student/attempts/{d['attempt']}/submit", {'answers': {str(q['id']): (right + 1) % 4}}).json()['attempt']
        self.assertEqual(late['ok'], 1, 'a finished attempt cannot be changed')

    def test_draft_tests_and_departments_are_respected(self):
        t = AptitudeTest.objects.create(title='Secret', status='Draft')
        AptitudeQuestion.objects.create(test=t, text='x?', options=['a', 'b'], answer=0)
        self.assertNotIn(t.id, [x['id'] for x in self.call('get', '/student/tests').json()['items']])
        self.assertEqual(self.start(t).status_code, 404)
        t.status, t.departments = 'Published', ['Civil' if self.me.department != 'Civil' else 'IT']
        t.save()
        self.assertNotIn(t.id, [x['id'] for x in self.call('get', '/student/tests').json()['items']])

    def test_admin_creates_edits_and_deletes_tests(self):
        body = {'t': 'Mock Test', 'cat': 'Mixed', 'dur': 20, 'pass': 50, 'neg': 0.5, 'max': 3, 'd': ['IT'], 'st': 'Draft', 'ds': 'Practice'}
        r = self.call('post', '/admin/tests', body, self.ad)
        self.assertEqual(r.status_code, 200, r.content)
        tid = r.json()['id']
        self.assertEqual(self.call('put', f'/admin/tests/{tid}', dict(body, st='Published'), self.ad).status_code, 400, 'cannot publish an empty test')
        bulk = 'Logical | 2 + 2 = ? | 3 | 4 | 5 | B | Basic addition\nVerbal | Opposite of hot? | Cold | Warm | A\nbad line'
        out = self.call('post', f'/admin/tests/{tid}/questions', {'bulk': bulk}, self.ad).json()
        self.assertEqual((out['added'], len(out['errors'])), (2, 1))
        self.assertEqual(self.call('put', f'/admin/tests/{tid}', dict(body, st='Published'), self.ad).status_code, 200)
        detail = self.call('get', f'/admin/tests/{tid}', token=self.ad).json()
        self.assertEqual([q['ans'] for q in detail['questions']], [1, 0])
        qid = detail['questions'][0]['id']
        self.assertEqual(self.call('put', f'/admin/questions/{qid}', {'q': '2 + 3 = ?', 'o': ['4', '5'], 'ans': 1, 'sec': 'Logical'}, self.ad).status_code, 200)
        self.assertEqual(self.call('put', f'/admin/questions/{qid}', {'q': 'x', 'o': ['only one'], 'ans': 0}, self.ad).status_code, 400)
        self.assertEqual(self.call('put', f'/admin/questions/{qid}', {'q': 'x', 'o': ['a', 'b'], 'ans': 5}, self.ad).status_code, 400)
        self.assertEqual(self.call('delete', f'/admin/tests/{tid}', token=self.ad).status_code, 200)
        self.assertEqual(self.call('post', '/admin/tests', dict(body, dur=0), self.ad).status_code, 400)
        self.assertEqual(self.call('post', '/admin/tests', dict(body, neg=3), self.ad).status_code, 400)
        self.assertEqual(self.call('post', '/admin/tests', body, self.st).status_code, 403)

    def test_admin_results_and_question_accuracy(self):
        d = self.call('get', f'/admin/tests/{self.test.id}', token=self.ad).json()
        self.assertEqual(len(d['attempts']), 6)
        self.assertTrue(all(0 <= a['pc'] <= 100 for a in d['attempts']))
        self.assertTrue(any(q['acc'] is not None for q in d['questions']))
        rows = self.call('get', '/admin/tests', token=self.ad).json()['items']
        row = next(x for x in rows if x['id'] == self.test.id)
        self.assertEqual((row['nq'], row['att']), (16, 6))
        self.assertIsNotNone(row['avg'])


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'], DEBUG=True)
class AnalyticsTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())
        self.ad = self.client.post('/api/auth/login', json.dumps({'email': 'admin@careertrack.com', 'password': 'admin123', 'role': 'admin'}), content_type='application/json').json()['token']

    def get(self, token=None):
        return self.client.get('/api/admin/analytics', HTTP_AUTHORIZATION=f'Bearer {token or self.ad}')

    def test_analytics_numbers_match_the_database(self):
        d = self.get().json()
        k = d['kpis']
        self.assertEqual(k['offers'], Application.objects.filter(status='Selected').count())
        self.assertEqual(k['applications'], Application.objects.count())
        self.assertEqual(k['students'], Student.objects.filter(onboarded=True).count())
        self.assertEqual(sum(x['placed'] for x in d['depts']), k['placed'])
        self.assertEqual(len(d['trend']), 12)
        self.assertEqual(sum(x['n'] for x in d['dist']), k['placed'])
        self.assertEqual(d['funnel'][0]['n'], k['applications'])
        counts = [f['n'] for f in d['funnel']]
        self.assertEqual(counts, sorted(counts, reverse=True), 'each stage can only lose applications')

    def test_analytics_risk_insights_and_access(self):
        d = self.get().json()
        self.assertTrue(d['insights'])
        self.assertTrue(all(r['p'] < 45 for r in d['at_risk']))
        self.assertEqual([r['p'] for r in d['at_risk']], sorted(r['p'] for r in d['at_risk']))
        student = self.client.post('/api/auth/login', json.dumps({'email': 'swara@example.com', 'password': 'student123', 'role': 'student'}), content_type='application/json').json()['token']
        self.assertEqual(self.get(student).status_code, 403)
        self.assertEqual(self.client.get('/api/admin/analytics').status_code, 401)


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'], DEBUG=True)
class RecruiterTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())
        self.rec = self.login('recruiter@infosys.com', 'recruiter123', 'recruiter')
        self.ad = self.login('admin@careertrack.com', 'admin123', 'admin')
        self.st = self.login('swara@example.com', 'student123')
        self.company = Recruiter.objects.get(user__username='recruiter@infosys.com').company

    def raw(self, method, path, data=None, token=None):
        h = {'HTTP_AUTHORIZATION': f'Bearer {token}'} if token else {}
        return getattr(self.client, method)('/api' + path, json.dumps(data) if data is not None else '', content_type='application/json', **h)

    def login(self, e, pw, role='student'):
        return self.raw('post', '/auth/login', {'email': e, 'password': pw, 'role': role}).json()['token']

    def call(self, method, path, data=None, token=None):
        return self.raw(method, path, data, token or self.rec)

    def job_payload(self, **over):
        d = {'t': 'Graduate Engineer Trainee', 'l': 'Pune', 'ty': 'Full Time', 'pk': '5 - 7 LPA', 'cat': 'IT & Software', 'ds': 'Build things', 'dl': (timezone.localdate() + datetime.timedelta(days=20)).isoformat(),
             'd': ['IT', 'Computer Engineering'], 'sk': ['Python', 'SQL'], 'min': 60}
        d.update(over)
        return d

    def test_login_rules_for_each_role(self):
        r = self.raw('post', '/auth/login', {'email': 'hr@newtech.example', 'password': 'recruiter123', 'role': 'recruiter'})
        self.assertEqual(r.status_code, 403)
        self.assertIn('approval', r.json()['error'])
        self.assertEqual(self.raw('post', '/auth/login', {'email': 'recruiter@infosys.com', 'password': 'recruiter123', 'role': 'student'}).status_code, 401)
        self.assertEqual(self.raw('post', '/auth/login', {'email': 'swara@example.com', 'password': 'student123', 'role': 'recruiter'}).status_code, 401)
        self.assertEqual(self.call('get', '/recruiter/bootstrap', token=self.st).status_code, 403)
        self.assertEqual(self.call('get', '/recruiter/bootstrap', token=self.ad).status_code, 403)
        self.assertEqual(self.raw('get', '/student/bootstrap', token=self.rec).status_code, 403)
        self.assertEqual(self.raw('get', '/admin/bootstrap', token=self.rec).status_code, 403)

    def test_registration_then_admin_approval_flow(self):
        body = {'name': 'Meera Joshi', 'email': 'meera@acme.io', 'phone': '9876501234', 'password': 'Passw0rd!', 'company': 'Acme Labs', 'designation': 'HR'}
        self.assertEqual(self.raw('post', '/auth/recruiter-register', body).status_code, 200)
        self.assertEqual(self.raw('post', '/auth/recruiter-register', body).status_code, 409)
        self.assertEqual(self.raw('post', '/auth/recruiter-register', dict(body, email='bad', company='')).status_code, 400)
        r = Recruiter.objects.get(user__username='meera@acme.io')
        self.assertEqual(r.status, 'Pending')
        from django.core import mail
        self.assertEqual(self.raw('post', '/auth/login', {'email': 'meera@acme.io', 'password': 'Passw0rd!', 'role': 'recruiter'}).json()['verify'], True)
        code = re.findall(r'\b(\d{6})\b', mail.outbox[-1].body)[0]
        self.assertEqual(self.raw('post', '/auth/verify', {'email': 'meera@acme.io', 'code': code}).json()['status'], 'Pending')
        mail.outbox.clear()
        ok = self.raw('put', f'/admin/recruiters/{r.id}', {'st': 'Approved'}, self.ad)
        self.assertEqual(ok.status_code, 200, ok.content)
        r.refresh_from_db()
        self.assertEqual((r.status, r.company.name), ('Approved', 'Acme Labs'))
        self.assertTrue(any('approved' in m.subject for m in mail.outbox))
        self.assertEqual(self.raw('post', '/auth/login', {'email': 'meera@acme.io', 'password': 'Passw0rd!', 'role': 'recruiter'}).status_code, 200)
        self.assertEqual(self.raw('put', f'/admin/recruiters/{r.id}', {'st': 'Disabled'}, self.ad).status_code, 200)
        self.assertEqual(self.raw('post', '/auth/login', {'email': 'meera@acme.io', 'password': 'Passw0rd!', 'role': 'recruiter'}).status_code, 403)
        self.assertEqual(self.raw('put', f'/admin/recruiters/{r.id}', {'st': 'Approved'}, self.st).status_code, 403)

    def test_recruiter_sees_only_own_company_data(self):
        d = self.call('get', '/recruiter/bootstrap').json()
        self.assertEqual(d['cos'][0]['id'], self.company.id)
        self.assertNotIn('dob', json.dumps(d['st']))
        self.assertTrue(d['jobs'])
        self.assertTrue(all(j['c'] == self.company.id for j in d['jobs']))
        job_ids = {j['id'] for j in d['jobs']}
        self.assertTrue(all(a['j'] in job_ids for a in d['apps']))
        self.assertTrue(all('score' in a['ai'] for a in d['apps']))
        self.assertEqual({s['id'] for s in d['st']}, {a['s'] for a in d['apps']})
        self.assertEqual(Application.objects.filter(job__company=self.company).count(), len(d['apps']))

    def test_recruiter_notifications_are_company_scoped_and_mark_seen(self):
        own = Recruiter.objects.get(user__username='recruiter@infosys.com')
        own_notice = RecruiterNotification.objects.create(recruiter=own, text='New application for a company job')
        other_company = Company.objects.exclude(pk=self.company.pk).first()
        other_user = User.objects.create_user('other-recruiter@example.com', password='Password123!')
        other = Recruiter.objects.create(user=other_user, company=other_company, status='Approved')
        other_notice = RecruiterNotification.objects.create(recruiter=other, text='Private company update')

        payload = self.call('get', '/recruiter/bootstrap').json()
        self.assertEqual([note['id'] for note in payload['na']], [own_notice.id])
        response = self.call('post', '/recruiter/notifications/read', {'id': own_notice.id})
        self.assertEqual(response.status_code, 200, response.content)
        own_notice.refresh_from_db()
        other_notice.refresh_from_db()
        self.assertTrue(own_notice.read)
        self.assertFalse(other_notice.read)
        self.assertEqual(self.call('post', '/recruiter/notifications/read', {'id': other_notice.id}).status_code, 200)
        other_notice.refresh_from_db()
        self.assertFalse(other_notice.read)

    def test_posted_job_is_hidden_until_admin_approves(self):
        r = self.call('post', '/recruiter/jobs', self.job_payload())
        self.assertEqual(r.status_code, 200, r.content)
        jid = r.json()['id']
        self.assertFalse(Job.objects.get(pk=jid).approved)
        titles = lambda: [j['t'] for j in self.raw('get', '/student/bootstrap', token=self.st).json()['jobs']]
        self.assertNotIn('Graduate Engineer Trainee', titles())
        self.assertEqual(self.raw('post', '/student/apply', {'job': jid}, self.st).status_code, 404)
        self.assertEqual(self.raw('get', '/student/ai/recommendations?limit=30', token=self.st).status_code, 200)
        before = Notification.objects.count()
        ok = self.raw('post', f'/admin/jobs/{jid}/approve', {}, self.ad)
        self.assertEqual(ok.status_code, 200, ok.content)
        self.assertIn('Graduate Engineer Trainee', titles())
        self.assertGreaterEqual(Notification.objects.count(), before)
        self.assertTrue(RecruiterNotification.objects.filter(recruiter__company=self.company, text__contains='Job approved').exists())
        admin_jobs = self.raw('get', '/admin/bootstrap', token=self.ad).json()['jobs']
        self.assertEqual(next(j for j in admin_jobs if j['id'] == jid)['ap'], 1)

    def test_admin_can_reject_a_pending_job(self):
        jid = self.call('post', '/recruiter/jobs', self.job_payload()).json()['id']
        self.assertEqual(self.raw('post', f'/admin/jobs/{jid}/approve', {'reject': True}, self.ad).json()['rejected'], True)
        self.assertFalse(Job.objects.filter(pk=jid).exists())

    def test_job_validation_and_ownership(self):
        self.assertEqual(self.call('post', '/recruiter/jobs', self.job_payload(t='')).status_code, 400)
        self.assertEqual(self.call('post', '/recruiter/jobs', self.job_payload(sk=[])).status_code, 400)
        other = Job.objects.exclude(company=self.company).first()
        self.assertEqual(self.call('put', f'/recruiter/jobs/{other.id}', self.job_payload()).status_code, 404)
        self.assertEqual(self.call('delete', f'/recruiter/jobs/{other.id}').status_code, 404)
        mine = Job.objects.filter(company=self.company, applications__isnull=False).first()
        self.assertEqual(self.call('delete', f'/recruiter/jobs/{mine.id}').status_code, 409)
        new = self.call('post', '/recruiter/jobs', self.job_payload()).json()['id']
        self.assertEqual(self.call('put', f'/recruiter/jobs/{new}', self.job_payload(t='Renamed trainee', c=other.company_id)).status_code, 200)
        self.assertEqual(Job.objects.get(pk=new).company_id, self.company.id, 'a recruiter cannot move a job to another company')
        self.assertEqual(self.call('delete', f'/recruiter/jobs/{new}').status_code, 200)

    def test_status_changes_and_interviews_only_for_own_applicants(self):
        mine = Application.objects.filter(job__company=self.company, status__in=['Applied', 'In Review']).first()
        theirs = Application.objects.exclude(job__company=self.company).first()
        self.assertEqual(self.call('put', f'/recruiter/applications/{theirs.id}/status', {'status': 'Shortlisted'}).status_code, 404)
        self.assertEqual(self.call('put', f'/recruiter/applications/{mine.id}/status', {'status': 'Closed'}).status_code, 400)
        n = Notification.objects.filter(student=mine.student).count()
        self.assertEqual(self.call('put', f'/recruiter/applications/{mine.id}/status', {'status': 'Shortlisted'}).status_code, 200)
        mine.refresh_from_db()
        self.assertEqual(mine.status, 'Shortlisted')
        self.assertGreater(Notification.objects.filter(student=mine.student).count(), n)
        when = (timezone.now() + datetime.timedelta(days=3)).isoformat()
        r = self.call('post', f'/recruiter/applications/{mine.id}/interviews', {'at': when, 'r': 'HR round', 'md': 'Online', 'lc': 'meet.example.com'})
        self.assertEqual(r.status_code, 200, r.content)
        iv = Interview.objects.get(application=mine)
        self.assertEqual(self.call('put', f'/recruiter/interviews/{iv.id}', {'at': when, 'md': 'Phone', 'r': 'Final'}).status_code, 200)
        self.assertEqual(self.call('post', f'/recruiter/applications/{theirs.id}/interviews', {'at': when, 'md': 'Online'}).status_code, 404)
        foreign = Interview.objects.exclude(application__job__company=self.company).first()
        if foreign:
            self.assertEqual(self.call('delete', f'/recruiter/interviews/{foreign.id}').status_code, 404)
        self.assertEqual(self.call('delete', f'/recruiter/interviews/{iv.id}').status_code, 200)

    def test_company_profile_update(self):
        ok = self.call('put', '/recruiter/company', {'tg': 'Hiring now', 'ab': 'We build software', 'w': 'https://example.com', 'em': '5000+', 'ct': '10'})
        self.assertEqual(ok.status_code, 200)
        self.company.refresh_from_db()
        self.assertEqual((self.company.tagline, self.company.website), ('Hiring now', 'https://example.com'))
        self.assertEqual(self.call('put', '/recruiter/company', {'w': 'javascript:alert(1)'}).status_code, 400)

    def test_job_description_writer(self):
        r = self.call('post', '/recruiter/ai/job-description', {'t': 'Backend Developer', 'sk': 'Python, SQL', 'ty': 'Full Time', 'l': 'Pune', 'd': ['IT'], 'min': 60, 'mb': 0})
        self.assertEqual(r.status_code, 200, r.content)
        d = r.json()
        for part in ('About the role', 'What you will do', 'What we are looking for', 'Selection process'):
            self.assertIn(part, d['description'])
        self.assertIn('Python', d['description'])
        self.assertIn('Pune', d['description'])
        self.assertEqual(d['role'], 'Backend Developer')
        self.assertTrue(d['suggested_skills'])
        empty = self.call('post', '/recruiter/ai/job-description', {'t': 'Full Stack Developer'}).json()
        self.assertTrue(empty['skills'] and any('Add the skills' in t for t in empty['tips']))
        intern = self.call('post', '/recruiter/ai/job-description', {'t': 'Data Analyst Intern', 'ty': 'Internship'}).json()
        self.assertIn('internship', intern['description'])
        many = self.call('post', '/recruiter/ai/job-description', {'t': 'Developer', 'sk': ','.join(f'S{i}' for i in range(10)), 'min': 85}).json()
        self.assertTrue(any('many required skills' in t for t in many['tips']) and any('cut-off' in t for t in many['tips']))
        self.assertEqual(self.call('post', '/recruiter/ai/job-description', {'t': 'x'}).status_code, 400)
        self.assertEqual(self.call('post', '/recruiter/ai/job-description', {'t': 'Backend Developer'}, self.st).status_code, 403)

    def test_candidate_brief_and_questions(self):
        a = Application.objects.filter(job__company=self.company).first()
        r = self.call('get', f'/recruiter/applications/{a.id}/brief')
        self.assertEqual(r.status_code, 200)
        d = r.json()
        self.assertIn(a.student.name, d['summary'])
        self.assertTrue(d['questions'] and len(d['questions']) <= 6)
        self.assertTrue(all(q['q'] and q['why'] for q in d['questions']))
        a.student.backlogs = 2
        a.student.save()
        flagged = self.call('get', f'/recruiter/applications/{a.id}/brief').json()
        self.assertTrue(any('backlog' in f for f in flagged['flags']))
        theirs = Application.objects.exclude(job__company=self.company).first()
        self.assertEqual(self.call('get', f'/recruiter/applications/{theirs.id}/brief').status_code, 404)


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'], DEBUG=True)
class ChatbotTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())
        self.me = Student.objects.get(user__username='swara@example.com')
        self.token = self.client.post('/api/auth/login', json.dumps({'email': 'swara@example.com', 'password': 'student123', 'role': 'student'}), content_type='application/json').json()['token']

    def ask(self, text, ctx=None):
        from .ai import chatbot
        return chatbot.handle(self.me, text, ctx or {})

    def test_greeting_and_help(self):
        r = self.ask('hello')
        self.assertIn('CareerBot', r['text'])
        self.assertTrue(r['chips'])
        self.assertIn('mock interview', self.ask('what can you do?')['text'].lower())

    def test_name_question_uses_the_signed_in_student(self):
        for question in ('What is my name?', "What's my full name?", 'Who am I?', 'Majha naav kay?'):
            with self.subTest(question=question):
                reply = self.ask(question)
                self.assertIn(self.me.name, reply['text'])
                self.assertEqual(reply['cards'][0]['h'], '#/profile')

    def test_answers_come_from_live_data(self):
        r = self.ask('my applications')
        self.assertIn(str(Application.objects.filter(student=self.me).count()), r['text'])
        self.assertEqual(len(r['cards']), min(5, Application.objects.filter(student=self.me).count()))
        self.assertTrue(r['cards'][0]['h'].startswith('#/track/'))
        iv = self.ask('when is my interview')
        self.assertIn('interview', iv['text'].lower())
        Interview.objects.filter(application__student=self.me).delete()
        self.assertIn('no upcoming interviews', self.ask('when is my interview')['text'])

    def test_recommend_and_deadlines(self):
        r = self.ask('recommend jobs for me')
        self.assertTrue(any(c['h'].startswith('#/job/') for c in r['cards']))
        self.assertIn('job', r['ctx'])

    def test_eligibility_names_the_reason_and_remembers_the_job(self):
        applied = Application.objects.filter(student=self.me).select_related('job__company').first().job
        r = self.ask(f'am i eligible for {applied.title} at {applied.company.name}')
        self.assertIn('already applied', r['text'])
        other = Job.objects.exclude(applications__student=self.me).filter(approved=True).first()
        r = self.ask(f'can I apply for {other.title} at {other.company.name}')
        self.assertIn(other.title, r['text'])
        self.assertEqual(r['ctx']['job'], other.id)
        follow = self.ask('what is the package?', r['ctx'])
        self.assertIn(other.package, follow['text'])
        self.assertIn(other.title, follow['text'])

    def test_ineligible_student_can_apply_and_chatbot_explains_criteria(self):
        policy = Setting.get()
        policy.one_offer = False
        policy.save(update_fields=['one_offer'])
        other = Job.objects.exclude(applications__student=self.me).filter(approved=True).first()
        other.min_percentage = 99
        other.save()
        self.assertTrue(logic.can_apply(self.me, other)[0])
        r = self.ask(f'why cant i apply to {other.title} at {other.company.name}')
        self.assertIn('you can apply', r['text'].lower())
        self.assertIn('listed criteria', r['text'].lower())

    def test_faq_retrieval_and_unknown_topics(self):
        self.assertIn('STAR', self.ask('what is the star method for behavioural answers')['text'])
        self.assertIn('one page', self.ask('resume tips for freshers')['text'])
        self.assertIn('not sure', self.ask('who won the cricket world cup')['text'])
        self.assertIn('Type your question', self.ask('   ')['text'])

    def test_faq_understands_rephrased_and_hinglish_questions(self):
        cv = self.ask('What should I put in my CV as a fresher?')['text']
        self.assertIn('one page', cv)
        hinglish = self.ask('Fresher sathi resume madhe kay lihaycha?')['text']
        self.assertIn('one page', hinglish)
        process = self.ask('placement process kasa asto?')['text']
        self.assertIn('eligibility and deadline', process)
        technical = self.ask('What should I study before a technical round?')['text']
        self.assertIn('job description', technical)

    def test_one_offer_answer_uses_the_live_policy(self):
        pol = Setting.get()
        pol.one_offer, pol.dream_multiplier = True, 2.0
        pol.save()
        self.assertIn('2x', self.ask('what is the one offer policy')['text'])
        pol.one_offer = False
        pol.save()
        self.assertIn('keep applying', self.ask('what is the one offer policy')['text'])

    def test_self_introduction_uses_the_profile(self):
        r = self.ask('tell me about yourself answer')
        self.assertIn(self.me.name, r['text'])
        self.assertIn(self.me.department, r['text'])

    def test_mock_interview_full_flow_and_scoring(self):
        r = self.ask('mock interview')
        self.assertEqual(len(r['ctx']['mock']['qs']), 5)
        ctx = r['ctx']
        good = 'I am a final year student with skills in python and sql. I built a project for example a shop app that used 3 tables and I want to learn and grow in a team.'
        for i in range(5):
            r = self.ask(good if i != 1 else 'ok', ctx)
            ctx = r['ctx']
            self.assertIn('Score', r['text'])
        self.assertNotIn('mock', ctx)
        self.assertIn('Mock interview finished', r['text'])

    def test_mock_interview_scores_reward_good_answers_and_can_stop(self):
        from .ai.chatbot import _evaluate
        q = {'q': 'x', 'points': ['mutable', 'immutable', 'list', 'tuple'], 'hint': 'h'}
        strong, _ = _evaluate('A list is mutable while a tuple is immutable, for example I use a tuple for fixed coordinates and a list for items that change over time in my project.', q)
        weak, notes = _evaluate('dont know', q)
        self.assertGreater(strong, weak)
        self.assertLessEqual(weak, 2)
        self.assertTrue(any('short' in n for n in notes))
        ctx = self.ask('practice interview')['ctx']
        stopped = self.ask('stop', ctx)
        self.assertNotIn('mock', stopped['ctx'])
        skipped = self.ask('skip', self.ask('mock interview')['ctx'])
        self.assertIn('Skipped', skipped['text'])

    def test_resume_readiness_skills_and_careers_intents(self):
        self.assertIn('/100', self.ask('analyse my resume')['text'])
        self.assertIn('outlook', self.ask('what are my placement chances')['text'])
        gap = self.ask('what skills should i learn')['text']
        self.assertTrue('Learn these next' in gap or 'already cover' in gap)
        self.assertTrue(self.ask('which career suits me')['cards'])

    def test_chat_endpoint_and_access(self):
        r = self.client.post('/api/student/chat', json.dumps({'message': 'hi', 'ctx': {}}), content_type='application/json', HTTP_AUTHORIZATION=f'Bearer {self.token}')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(set(r.json()), {'text', 'cards', 'chips', 'ctx'})
        self.assertEqual(self.client.post('/api/student/chat', json.dumps({'message': 'hi'}), content_type='application/json').status_code, 401)
        bad = self.client.post('/api/student/chat', json.dumps({'message': 'hi', 'ctx': 'oops'}), content_type='application/json', HTTP_AUTHORIZATION=f'Bearer {self.token}')
        self.assertEqual(bad.status_code, 200)


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'], DEBUG=True, MEDIA_ROOT=tempfile.mkdtemp())
class OfferLetterTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())
        self.tokens = {r: self.login(*c, r) for r, c in {'student': ('swara@example.com', 'student123'), 'admin': ('admin@careertrack.com', 'admin123'),
                                                          'recruiter': ('recruiter@infosys.com', 'recruiter123')}.items()}
        self.me = Student.objects.get(user__username='swara@example.com')
        self.company = Recruiter.objects.get(user__username='recruiter@infosys.com').company
        # a Selected application of this student at the recruiter's company
        self.app = Application.objects.filter(student=self.me, job__company=self.company).first() or Application.objects.filter(job__company=self.company).first()
        self.app.status = 'Selected'
        self.app.student = self.me
        self.app.save()

    def login(self, e, pw, role):
        return self.client.post('/api/auth/login', json.dumps({'email': e, 'password': pw, 'role': role}), content_type='application/json').json()['token']

    def upload(self, role, data=None, name='offer.pdf', content=None, app=None, **fields):
        from django.core.files.uploadedfile import SimpleUploadedFile
        f = SimpleUploadedFile(name, content if content is not None else make_pdf(['Offer letter', 'CTC 6 LPA']), content_type='application/pdf')
        body = dict({'file': f}, **fields)
        return self.client.post(f'/api/{role}/applications/{(app or self.app).id}/offer', body, HTTP_AUTHORIZATION=f'Bearer {self.tokens[role]}')

    def get(self, path, role):
        return self.client.get('/api' + path, HTTP_AUTHORIZATION=f'Bearer {self.tokens[role]}')

    def test_admin_attaches_letter_student_downloads_and_responds(self):
        from django.core import mail
        mail.outbox.clear()
        r = self.upload('admin', joining='2027-07-01', note='Report to Pune office')
        self.assertEqual(r.status_code, 200, r.content)
        self.app.refresh_from_db()
        self.assertTrue(self.app.offer_letter.name.startswith('offers/'))
        self.assertEqual(self.app.offer_joining.isoformat(), '2027-07-01')
        self.assertTrue(any('offer letter' in m.body.lower() for m in mail.outbox))
        boot = self.client.get('/api/student/bootstrap', HTTP_AUTHORIZATION=f'Bearer {self.tokens["student"]}').json()
        of = next(a for a in boot['apps'] if a['id'] == self.app.id)['of']
        self.assertEqual((of['jn'], of['rs']), ('2027-07-01', ''))
        f = self.get(f'/student/offers/{self.app.id}/file', 'student')
        self.assertEqual(f.status_code, 200)
        self.assertEqual(b''.join(f.streaming_content)[:5], b'%PDF-')
        self.assertEqual(self.client.post(f'/api/student/offers/{self.app.id}/respond', json.dumps({'response': 'Accepted'}), content_type='application/json',
                                          HTTP_AUTHORIZATION=f'Bearer {self.tokens["student"]}').status_code, 200)
        again = self.client.post(f'/api/student/offers/{self.app.id}/respond', json.dumps({'response': 'Declined'}), content_type='application/json', HTTP_AUTHORIZATION=f'Bearer {self.tokens["student"]}')
        self.assertEqual(again.status_code, 409)
        self.assertEqual(self.upload('admin').status_code, 409, 'a letter cannot be replaced after the student answered')

    def test_recruiter_can_attach_only_for_own_company(self):
        self.assertEqual(self.upload('recruiter', joining='2027-08-01').status_code, 200)
        other = Application.objects.exclude(job__company=self.company).first()
        other.status = 'Selected'
        other.save()
        self.assertEqual(self.upload('recruiter', app=other).status_code, 404)
        self.assertEqual(self.get(f'/recruiter/offers/{other.id}/file', 'recruiter').status_code, 404)
        self.assertEqual(self.get(f'/recruiter/offers/{self.app.id}/file', 'recruiter').status_code, 200)

    def test_validation(self):
        self.assertEqual(self.upload('admin', content=b'not a pdf at all').status_code, 400)
        self.assertEqual(self.upload('admin', name='letter.docx').status_code, 400)
        self.assertEqual(self.upload('admin', content=b'%PDF-' + b'0' * (6 * 1024 * 1024)).status_code, 400)
        self.assertEqual(self.upload('admin', joining='soon').status_code, 400)
        self.app.status = 'Shortlisted'
        self.app.save()
        self.assertEqual(self.upload('admin').status_code, 409)

    def test_letters_are_private(self):
        self.upload('admin')
        self.app.refresh_from_db()
        self.assertEqual(self.client.get('/media/' + self.app.offer_letter.name).status_code, 404)
        self.assertEqual(self.client.get(f'/api/student/offers/{self.app.id}/file').status_code, 401)
        other_student = Student.objects.exclude(pk=self.me.pk).first()
        other_student.user.set_password('x12345678')
        other_student.user.save()
        tok = self.login(other_student.user.username, 'x12345678', 'student')
        self.assertEqual(self.client.get(f'/api/student/offers/{self.app.id}/file', HTTP_AUTHORIZATION=f'Bearer {tok}').status_code, 404)
        self.assertEqual(self.client.post(f'/api/student/offers/{self.app.id}/respond', json.dumps({'response': 'Accepted'}), content_type='application/json', HTTP_AUTHORIZATION=f'Bearer {tok}').status_code, 404)

    def test_remove_letter_and_response_needs_a_letter(self):
        self.assertEqual(self.client.post(f'/api/student/offers/{self.app.id}/respond', json.dumps({'response': 'Accepted'}), content_type='application/json',
                                          HTTP_AUTHORIZATION=f'Bearer {self.tokens["student"]}').status_code, 409)
        self.upload('admin')
        r = self.client.delete(f'/api/admin/applications/{self.app.id}/offer', HTTP_AUTHORIZATION=f'Bearer {self.tokens["admin"]}')
        self.assertEqual(r.status_code, 200)
        self.app.refresh_from_db()
        self.assertFalse(self.app.offer_letter)
        self.assertEqual(self.get(f'/student/offers/{self.app.id}/file', 'student').status_code, 404)


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'], DEBUG=True)
class LiveNotificationTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())
        self.me = Student.objects.get(user__username='swara@example.com')
        self.token = self.client.post('/api/auth/login', json.dumps({'email': 'swara@example.com', 'password': 'student123', 'role': 'student'}), content_type='application/json').json()['token']
        self.auth = {'HTTP_AUTHORIZATION': f'Bearer {self.token}'}

    def test_poll_returns_only_newer_notifications(self):
        last = self.client.post('/api/student/stream-token', **self.auth).json()['last']
        self.assertEqual(self.client.get(f'/api/student/notifications/poll?after={last}', **self.auth).json()['items'], [])
        logic.notify(self.me, 'Interview scheduled for tomorrow')
        d = self.client.get(f'/api/student/notifications/poll?after={last}', **self.auth).json()
        self.assertEqual([x['t'] for x in d['items']], ['Interview scheduled for tomorrow'])
        self.assertGreaterEqual(d['unread'], 1)
        other = Student.objects.exclude(pk=self.me.pk).first()
        logic.notify(other, 'Not yours')
        self.assertNotIn('Not yours', [x['t'] for x in self.client.get(f'/api/student/notifications/poll?after={last}', **self.auth).json()['items']])
        self.assertEqual(self.client.get('/api/student/notifications/poll').status_code, 401)

    def test_stream_requires_a_valid_token_and_is_event_stream(self):
        self.assertEqual(self.client.get('/api/stream?t=bogus').status_code, 401)
        tok = self.client.post('/api/student/stream-token', **self.auth).json()['token']
        from unittest import mock
        import placement.views_stream as vs
        with mock.patch.object(vs, 'MAX_SECONDS', 0.0):
            r = self.client.get(f'/api/stream?t={tok}')
            self.assertEqual(r['Content-Type'], 'text/event-stream')
            body = b''.join(r.streaming_content).decode()
        self.assertIn('retry:', body)
        self.assertIn('event: bye', body)

    def test_stream_pushes_a_new_notification(self):
        from unittest import mock
        import placement.views_stream as vs
        tok = self.client.post('/api/student/stream-token', **self.auth).json()['token']
        with mock.patch.object(vs, 'POLL_EVERY', 0), mock.patch.object(vs, 'MAX_SECONDS', 0.3):
            r = self.client.get(f'/api/stream?t={tok}')
            it = iter(r.streaming_content)
            next(it)                                           # the retry line
            logic.notify(self.me, 'New job posted: Data Analyst')
            body = b''.join(it).decode()
        self.assertIn('event: notify', body)
        self.assertIn('New job posted: Data Analyst', body)


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'], DEBUG=True)
class EmailVerificationAndOtpTests(TestCase):
    def setUp(self):
        cache.clear()
        call_command('seed_demo', stdout=io.StringIO())

    def post(self, path, data, token=None):
        h = {'HTTP_AUTHORIZATION': f'Bearer {token}'} if token else {}
        return self.client.post('/api' + path, json.dumps(data), content_type='application/json', **h)

    def code(self):
        from django.core import mail
        return re.findall(r'\b(\d{6})\b', mail.outbox[-1].body)[0]

    def register(self, email='new@student.edu'):
        return self.post('/auth/register', {'name': 'New Student', 'email': email, 'phone': '9876500001', 'password': 'Passw0rd!'})

    def test_new_account_is_inactive_until_the_code_is_entered(self):
        r = self.register()
        self.assertEqual(r.status_code, 200)
        self.assertEqual(set(r.json()) - {'dev_code'}, {'verify', 'email'})
        u = User.objects.get(username='new@student.edu')
        self.assertFalse(u.is_active)
        login = self.post('/auth/login', {'email': 'new@student.edu', 'password': 'Passw0rd!', 'role': 'student'})
        self.assertEqual((login.status_code, login.json()['verify']), (403, True))
        self.assertEqual(self.post('/auth/verify', {'email': 'new@student.edu', 'code': '000000'}).status_code, 400)
        ok = self.post('/auth/verify', {'email': 'new@student.edu', 'code': self.code()})
        self.assertEqual(ok.status_code, 200)
        self.assertTrue(ok.json()['token'])
        u.refresh_from_db()
        self.assertTrue(u.is_active)
        self.assertEqual(self.post('/auth/login', {'email': 'new@student.edu', 'password': 'Passw0rd!', 'role': 'student'}).status_code, 200)
        self.assertEqual(self.post('/auth/verify', {'email': 'new@student.edu', 'code': '123456'}).status_code, 400, 'a verified account cannot be verified again')

    def test_wrong_password_never_reveals_an_unverified_account(self):
        self.register()
        r = self.post('/auth/login', {'email': 'new@student.edu', 'password': 'wrong-one', 'role': 'student'})
        self.assertEqual(r.status_code, 401)
        self.assertNotIn('verify', r.json())

    def test_code_is_burned_after_five_wrong_tries_and_resend_has_a_cooldown(self):
        self.register()
        good = self.code()
        for _ in range(5):
            self.post('/auth/verify', {'email': 'new@student.edu', 'code': '999999' if good != '999999' else '111111'})
        self.assertEqual(self.post('/auth/verify', {'email': 'new@student.edu', 'code': good}).status_code, 400)
        self.assertEqual(self.post('/auth/resend', {'email': 'new@student.edu'}).status_code, 429)
        cache.clear()
        self.assertEqual(self.post('/auth/resend', {'email': 'new@student.edu'}).json()['sent'], True)
        self.assertEqual(self.post('/auth/verify', {'email': 'new@student.edu', 'code': self.code()}).status_code, 200)

    def test_codes_cannot_be_requested_without_limit(self):
        self.register()
        for _ in range(5):
            cache.delete_many([k for k in ('codecool:verify:%d' % User.objects.get(username='new@student.edu').id,)])
            self.assertEqual(self.post('/auth/resend', {'email': 'new@student.edu'}).status_code, 200)
        cache.delete('codecool:verify:%d' % User.objects.get(username='new@student.edu').id)
        self.assertEqual(self.post('/auth/resend', {'email': 'new@student.edu'}).status_code, 429)

    def test_expired_code_is_rejected(self):
        from .models import AuthCode
        self.register()
        code = self.code()
        AuthCode.objects.filter(purpose='verify').update(created=timezone.now() - datetime.timedelta(minutes=11))
        self.assertEqual(self.post('/auth/verify', {'email': 'new@student.edu', 'code': code}).status_code, 400)

    def test_otp_login_for_students_and_approved_recruiters(self):
        from django.core import mail
        mail.outbox.clear()
        self.assertEqual(self.post('/auth/otp/request', {'email': 'swara@example.com', 'role': 'student'}).json()['sent'], True)
        self.assertEqual(len(mail.outbox), 1)
        bad = self.post('/auth/otp/verify', {'email': 'swara@example.com', 'role': 'student', 'code': '000000'})
        self.assertEqual(bad.status_code, 401)
        ok = self.post('/auth/otp/verify', {'email': 'swara@example.com', 'role': 'student', 'code': self.code()})
        self.assertEqual(ok.status_code, 200, ok.content)
        self.assertEqual(self.client.get('/api/student/bootstrap', HTTP_AUTHORIZATION=f'Bearer {ok.json()["token"]}').status_code, 200)
        self.assertEqual(self.post('/auth/otp/verify', {'email': 'swara@example.com', 'role': 'student', 'code': self.code()}).status_code, 401, 'a code works only once')
        self.post('/auth/otp/request', {'email': 'recruiter@infosys.com', 'role': 'recruiter'})
        r = self.post('/auth/otp/verify', {'email': 'recruiter@infosys.com', 'role': 'recruiter', 'code': self.code()})
        self.assertEqual(r.status_code, 200)

    def test_otp_is_not_available_to_admins_and_hides_unknown_accounts(self):
        from django.core import mail
        self.assertEqual(self.post('/auth/otp/request', {'email': 'admin@careertrack.com', 'role': 'admin'}).status_code, 400)
        mail.outbox.clear()
        r = self.post('/auth/otp/request', {'email': 'nobody@nowhere.com', 'role': 'student'})
        self.assertEqual((r.status_code, r.json()['sent']), (200, True))
        self.assertEqual(len(mail.outbox), 0)
        self.post('/auth/otp/request', {'email': 'hr@newtech.example', 'role': 'recruiter'})      # recruiter still waiting for approval
        self.assertEqual(len(mail.outbox), 0)
        self.post('/auth/otp/request', {'email': 'swara@example.com', 'role': 'student'})
        code = self.code()
        self.assertEqual(self.post('/auth/otp/verify', {'email': 'swara@example.com', 'role': 'recruiter', 'code': code}).status_code, 401, 'a code only works for the right role')

