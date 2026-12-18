"""Knowledge for CareerBot: FAQ answers about the portal and the placement process, preparation tips, and the
mock-interview question bank. Answers are written to be short enough to read on a phone."""

# Each entry: id, example questions (used for matching), answer, optional links [(label, route)]
FAQ = [
    {'id': 'complete-profile', 'q': ['how to complete my profile', 'profile completion', 'update my profile', 'fill profile details'],
     'a': 'Open **My Profile** and fill each tab: Personal Info, Academic Details, Skills & Interests and Resume & Documents. A complete profile is needed to apply and it raises your match scores.', 'links': [('Open My Profile', '#/profile')]},
    {'id': 'upload-resume', 'q': ['how to upload resume', 'which resume format', 'resume upload size', 'add my cv'],
     'a': 'Upload your resume in **My Profile > Resume & Documents**. PDF, DOC or DOCX up to 5 MB. No resume yet? Build one in the **Resume Builder** and save it as a PDF.', 'links': [('Resume Builder', '#/builder'), ('My Profile', '#/profile')]},
    {'id': 'how-apply', 'q': ['how to apply for a job', 'apply to job', 'how do i apply', 'application process'],
     'a': 'Open **Job Opportunities** (or **AI Job Matches**), pick any open job and tap **Apply**. Eligibility criteria and match scores help you understand the role, but they do not block your application. You need a resume, must apply before the deadline, and campus one-offer policy may apply.', 'links': [('Browse jobs', '#/jobs'), ('AI Job Matches', '#/matches')]},
    {'id': 'cannot-apply', 'q': ['why cannot i apply', 'apply button disabled', 'not eligible for job', 'why am i not eligible'],
     'a': 'Not meeting a job department, marks, backlog or skill criterion does not block applying; the recruiter and placement cell review every application. The Apply button is blocked only if you already applied, the deadline passed, you have not uploaded a resume, or the campus one-offer policy restricts that job. Tell me a job name and I will check the details.'},
    {'id': 'status-meaning', 'q': ['what do application stages mean', 'meaning of shortlisted', 'what is in review', 'application status meaning'],
     'a': 'Applied, then **In Review**, then **Shortlisted**, then **Interview**, then **Selected**. Rejected and Closed are final. Open **My Applications > Track** to see the full timeline of any application.', 'links': [('My Applications', '#/applications')]},
    {'id': 'withdraw', 'q': ['can i withdraw application', 'cancel my application', 'remove application'],
     'a': 'Yes. Open **My Applications** and choose **Withdraw** on the application. You can apply again before the deadline.', 'links': [('My Applications', '#/applications')]},
    {'id': 'skill-match', 'q': ['how is skill match calculated', 'what is skill match', 'skills percentage required'],
     'a': 'Skill match is the share of a job\'s required skills that you have on your profile. A 60% match is shown as meeting the listed skill criteria, but a lower score does not stop you from applying. Keeping your skills updated helps recruiters assess your profile.'},
    {'id': 'calendar', 'q': ['where is my interview schedule', 'interview calendar', 'add interview to calendar', 'how to know interview time'],
     'a': 'You get a notification as soon as an interview is scheduled. Everything is on **Interviews & Calendar**, where you can also add events to your phone calendar.', 'links': [('Open calendar', '#/interviews')]},
    {'id': 'drive-register', 'q': ['how to register for a drive', 'campus drive registration', 'placement drive'],
     'a': 'Open **Interviews & Calendar**, find the drive under Placement drives and tap **Register**. You can cancel until the registration deadline.', 'links': [('Open calendar', '#/interviews')]},
    {'id': 'notifications', 'q': ['how to turn on email alerts', 'sms notifications', 'notification settings', 'stop emails'],
     'a': 'Go to **Settings > Email and SMS alerts** to choose email and SMS. In-app notifications always stay on.', 'links': [('Settings', '#/settings')]},
    {'id': 'dark-mode', 'q': ['dark mode', 'change theme', 'night mode'],
     'a': 'Tap the moon icon at the top, or open **More > Appearance** on your phone. **Auto** follows your device.'},
    {'id': 'install-app', 'q': ['install app on phone', 'add to home screen', 'use as mobile app'],
     'a': 'Open the portal in your phone browser, then use **Add to Home Screen** (Chrome menu or Safari share button). It opens full screen like an app.'},
    {'id': 'forgot-password', 'q': ['forgot password', 'reset password', 'change password'],
     'a': 'On the login page choose **Forgot password** and use the code sent to your email. If you are already logged in, change it in **Settings**.', 'links': [('Settings', '#/settings')]},
    {'id': 'one-offer', 'q': ['what is one offer policy', 'can i apply after selected', 'multiple offers', 'dream offer'],
     'a': '__ONE_OFFER__'},
    {'id': 'offer-letter', 'q': ['what to check in offer letter', 'offer letter details', 'joining letter', 'how to read offer letter'],
     'a': 'Check these in your offer letter: **designation, CTC breakup** (fixed, variable, joining bonus), **joining date and location**, **probation and notice period**, **bond or service agreement** if any, and the **last date to accept**. Ask the placement cell if anything is unclear before you sign.'},
    {'id': 'tell-me-about-yourself', 'q': ['tell me about yourself answer', 'introduce yourself in interview', 'self introduction'],
     'a': '__INTRO__'},
    {'id': 'strengths-weakness', 'q': ['what are your strengths and weaknesses', 'greatest weakness answer', 'how to answer weakness'],
     'a': '**Strength:** pick one that fits the job and prove it with a short example (for instance, "I learn fast: I built my first React app in two weeks.").\n**Weakness:** name a real, small one and show the fix (for instance, "I used to rush testing, so now I write a checklist before every demo."). Never say "I have no weakness" or use a fake one.'},
    {'id': 'why-hire', 'q': ['why should we hire you', 'why hire you answer', 'what makes you different'],
     'a': 'Use this 3 part answer: **(1)** the skills the job needs that you have, **(2)** one proof (a project or result with numbers), **(3)** your attitude to learn and contribute. Keep it under 45 seconds.'},
    {'id': 'star', 'q': ['what is star method', 'behavioural interview answer structure', 'situation task action result'],
     'a': 'The **STAR** method: **S**ituation (context), **T**ask (your responsibility), **A**ction (what *you* did), **R**esult (the outcome, with a number if possible). Use it for "tell me about a time when..." questions.'},
    {'id': 'project-questions', 'q': ['how to explain my project', 'project questions in interview', 'what will they ask about my project'],
     'a': 'Be ready to explain: **the problem it solves, your exact role, the tech stack and why you chose it, one hard bug you fixed, how you tested it, and what you would improve**. Interviewers often go deep on one part, so know every line of your own project.'},
    {'id': 'resume-tips', 'q': ['resume tips', 'how to improve my resume', 'ats friendly resume', 'resume format for freshers',
                                'what should i write in my cv as a fresher', 'what to include in a fresher resume',
                                'fresher sathi resume madhe kay lihaycha', 'resume madhe kay lihaycha'],
     'a': 'A strong fresher resume: **one page**, clear headings (Education, Skills, Projects, Certifications), bullets that start with action verbs (Built, Designed, Automated), **numbers** in results, links to GitHub and LinkedIn, and keywords from the job. Use my **Resume Analyzer** for a personal check.', 'links': [('Resume Analyzer', '#/resumeai'), ('Resume Builder', '#/builder')]},
    {'id': 'aptitude-prep', 'q': ['how to prepare for aptitude test', 'aptitude preparation tips', 'quant tips', 'logical reasoning tips'],
     'a': 'Aptitude plan: **1)** revise formulas (percentages, ratios, time and work, speed and distance, interest), **2)** practise 20 questions daily with a timer, **3)** learn shortcuts for series, coding-decoding and blood relations, **4)** skip hard questions first and return, **5)** review every wrong answer. Use the **Aptitude Tests** here for practice.', 'links': [('Aptitude Tests', '#/tests')]},
    {'id': 'gd-tips', 'q': ['group discussion tips', 'how to do gd', 'gd preparation'],
     'a': 'In a group discussion: **start or conclude** if you can, speak in short clear points, **agree and add** instead of fighting, use one fact or example, let others speak, and keep eye contact. Quality beats quantity.'},
    {'id': 'hr-questions', 'q': ['common hr questions', 'hr interview questions list', 'what hr asks fresher'],
     'a': 'Common HR questions: **tell me about yourself, why this company, strengths and weaknesses, where do you see yourself in 5 years, why should we hire you, are you willing to relocate, do you have any questions for us.** Type **mock interview** and I will practise these with you.'},
    {'id': 'dsa-prep', 'q': ['how to prepare dsa', 'coding interview preparation', 'data structures preparation plan',
                             'how do i prepare for a coding round', 'how to prepare for technical coding questions'],
     'a': 'Coding round plan: **arrays and strings, hashing, two pointers, sorting and searching, linked lists, stacks and queues, trees, recursion, basic dynamic programming.** Solve 2 problems a day, explain your approach aloud, and learn time complexity (O notation) for each solution.'},
    {'id': 'sql-prep', 'q': ['sql interview questions', 'how to prepare sql', 'dbms preparation'],
     'a': 'SQL and DBMS essentials: **joins (inner, left), GROUP BY with HAVING, subqueries, indexes, primary and foreign keys, normalization (1NF to 3NF), ACID properties, transactions.** Practise writing queries on a sample database, not just reading them.'},
    {'id': 'interview-day', 'q': ['what to carry for interview', 'interview day checklist', 'dress code interview', 'how to dress for interview'],
     'a': 'Interview day: carry **2 printed resumes, college ID, mark sheets, certificates and a notebook**. Dress in clean formals, reach **20 minutes early**, test your internet and camera for online rounds, and keep your phone on silent.'},
    {'id': 'salary-negotiation', 'q': ['salary negotiation for fresher', 'can i negotiate package', 'how to ask for higher salary'],
     'a': 'For campus offers the package is usually fixed, so negotiation is limited. Focus on **role, learning, location and joining bonus** instead, ask politely, and compare the **CTC breakup** (fixed vs variable) not just the total number.'},
    {'id': 'email-etiquette', 'q': ['how to write email to hr', 'email etiquette to recruiter', 'follow up email after interview'],
     'a': 'Keep it short: a clear subject (e.g. "Follow up: Data Analyst interview, Swara Narkar"), a polite greeting, one line about the interview, one line of thanks, your phone number, and **Regards** with your full name. Send it within 24 hours.'},
    {'id': 'github-linkedin', 'q': ['how to build github profile', 'linkedin profile tips', 'github for placements'],
     'a': 'Pin 3 good repositories with a clear **README** (what it does, screenshots, how to run). Commit regularly, not in one day. On **LinkedIn** use a clear photo, a headline with your target role, and list projects and certificates.'},
    {'id': 'communication', 'q': ['improve communication skills', 'english speaking tips', 'confidence in interview'],
     'a': 'Practise aloud for 10 minutes daily: answer common questions on video and watch yourself. Speak slowly, pause instead of saying "um", structure answers in 3 points, and **learn the answer to every line on your resume**.'},
    {'id': 'no-offer-yet', 'q': ['i am not getting selected', 'rejected in many interviews', 'feeling demotivated', 'no job offer yet'],
     'a': 'Rejections are normal and almost every placed student faced several. Ask what went wrong (aptitude, technical, communication), fix **one** thing per week, and keep applying. Check **Skill Gap & Readiness** for the highest-value improvements.', 'links': [('Skill Gap & Readiness', '#/readiness')]},
    {'id': 'campus-placement-process', 'q': ['what is the campus placement process', 'how does placement work', 'steps for campus placements',
                                               'placement process kasa asto', 'how do i get placed through campus'],
     'a': "Start by completing your profile and uploading a current resume. Check each job's eligibility and deadline, then apply from **Job Opportunities** or **AI Job Matches**. Track updates in **My Applications**; interview schedules and campus drives appear in **Interviews & Calendar**. The number and type of rounds vary by company.", 'links': [('Browse jobs', '#/jobs'), ('My Applications', '#/applications'), ('Interviews & Calendar', '#/interviews')]},
    {'id': 'technical-interview-prep', 'q': ['how to prepare for a technical interview', 'technical interview tips for freshers',
                                               'what to study for a technical round', 'how to answer technical questions'],
     'a': 'Review the fundamentals named in the job description, practise explaining your own projects, and solve a few timed coding or subject questions each day. Speak your reasoning aloud, test edge cases, and say honestly when you are unsure. I can run a **mock interview** for practice.'},
    {'id': 'project-resume-bullets', 'q': ['how to write project in resume', 'how to describe project on cv',
                                             'what should i write about my project', 'resume project points'],
     'a': 'For each project, write 1–3 bullets: start with an action verb, name the problem and technologies, state your personal contribution, and add a truthful result or scale (for example, test cases, users, or time saved). Be ready to explain every tool and claim in an interview.'},
    {'id': 'after-rejection', 'q': ['what should i do after interview rejection', 'how to improve after getting rejected',
                                     'how to ask hr for feedback', 'i failed an interview what next'],
     'a': 'If appropriate, politely ask the recruiter for one area to improve; feedback may not always be available. Note which round was difficult, practise that skill with specific questions, and keep applying to roles that fit your profile. A rejection is not a judgement of your overall potential.'},
]

# ---------------------------------------------------------------- mock interview
# kind: hr / project / tech. 'points' are the ideas a good answer mentions (matched as keywords).
HR_QUESTIONS = [
    {'q': 'Tell me about yourself.', 'points': ['student', 'skills', 'project', 'interest', 'goal', 'learn'], 'hint': 'Cover your background, key skills, one project and what you are looking for. About 45 seconds.'},
    {'q': 'Why do you want to join this company?', 'points': ['learn', 'growth', 'product', 'work', 'culture', 'skills'], 'hint': 'Show you know the company, link it to your skills and say what you hope to learn.'},
    {'q': 'What are your strengths and weaknesses?', 'points': ['strength', 'weakness', 'improve', 'example', 'learn'], 'hint': 'One strength with an example, one small weakness with how you are fixing it.'},
    {'q': 'Where do you see yourself in five years?', 'points': ['learn', 'grow', 'role', 'skills', 'responsibility', 'team'], 'hint': 'Talk about growing your skills and taking more responsibility, not about leaving or becoming a manager overnight.'},
    {'q': 'Tell me about a time you worked in a team and faced a problem.', 'points': ['team', 'problem', 'solved', 'result', 'communication', 'task'], 'hint': 'Use STAR: situation, task, your action, result with a number if you can.'},
    {'q': 'Why should we hire you?', 'points': ['skills', 'project', 'learn', 'contribute', 'quick', 'team'], 'hint': 'Skills the job needs, one proof (project or result) and your attitude to learn.'},
]
TECH_QUESTIONS = {
    'python': [{'q': 'What is the difference between a list and a tuple in Python?', 'points': ['mutable', 'immutable', 'list', 'tuple', 'faster', 'dictionary key', 'hashable'], 'hint': 'Lists are mutable, tuples are immutable (so hashable and slightly faster).'},
               {'q': 'What are decorators in Python?', 'points': ['function', 'wrap', 'another function', 'behaviour', 'syntax', '@', 'logging', 'authentication'], 'hint': 'A decorator wraps a function to add behaviour without changing its code, written with the @ syntax.'}],
    'java': [{'q': 'What is the difference between an abstract class and an interface in Java?', 'points': ['abstract', 'interface', 'multiple inheritance', 'implement', 'extends', 'method', 'default'], 'hint': 'A class can implement many interfaces but extend only one class; abstract classes can hold state and constructors.'},
             {'q': 'Explain how garbage collection works in Java.', 'points': ['memory', 'unused', 'objects', 'heap', 'automatic', 'jvm', 'reference'], 'hint': 'The JVM automatically frees heap memory of objects that are no longer referenced.'}],
    'javascript': [{'q': 'What is the difference between var, let and const?', 'points': ['scope', 'block', 'function', 'reassign', 'hoisting', 'const', 'let'], 'hint': 'var is function scoped and hoisted; let and const are block scoped; const cannot be reassigned.'},
                   {'q': 'What is a closure in JavaScript?', 'points': ['function', 'scope', 'outer', 'variable', 'remember', 'access', 'lexical'], 'hint': 'A function that remembers variables from its outer scope even after the outer function has finished.'}],
    'react': [{'q': 'What is the virtual DOM and why does React use it?', 'points': ['virtual', 'dom', 'diff', 'update', 'performance', 'render', 'compare'], 'hint': 'React keeps a lightweight copy of the DOM, compares (diffs) changes and updates only what changed.'},
              {'q': 'What is the difference between state and props?', 'points': ['state', 'props', 'component', 'immutable', 'parent', 'change', 'pass'], 'hint': 'Props are passed down from a parent and read-only; state is owned by the component and can change.'}],
    'sql': [{'q': 'What is the difference between WHERE and HAVING?', 'points': ['where', 'having', 'group', 'aggregate', 'filter', 'rows', 'before', 'after'], 'hint': 'WHERE filters rows before grouping; HAVING filters groups after aggregation.'},
            {'q': 'Explain the types of SQL joins.', 'points': ['inner', 'left', 'right', 'full', 'match', 'rows', 'tables', 'null'], 'hint': 'Inner returns matching rows, left keeps all left rows, right keeps all right rows, full keeps both.'}],
    'html': [{'q': 'What is semantic HTML and why is it important?', 'points': ['semantic', 'meaning', 'header', 'article', 'accessibility', 'seo', 'screen reader'], 'hint': 'Tags like header, nav and article describe meaning, which helps accessibility and SEO.'}],
    'css': [{'q': 'Explain the CSS box model.', 'points': ['content', 'padding', 'border', 'margin', 'width', 'box-sizing'], 'hint': 'Every element is content plus padding, border and margin; box-sizing changes how width is counted.'}],
    'data structures': [{'q': 'What is the difference between an array and a linked list?', 'points': ['array', 'linked list', 'index', 'memory', 'insert', 'delete', 'contiguous', 'pointer'], 'hint': 'Arrays give O(1) access by index; linked lists give cheap insert and delete but sequential access.'},
                        {'q': 'Where is a hash table used and how does it handle collisions?', 'points': ['hash', 'key', 'value', 'collision', 'chaining', 'open addressing', 'o(1)'], 'hint': 'Key to value lookup in O(1) on average; collisions are handled by chaining or open addressing.'}],
    'dbms': [{'q': 'What are ACID properties?', 'points': ['atomicity', 'consistency', 'isolation', 'durability', 'transaction'], 'hint': 'Atomicity, Consistency, Isolation, Durability: the guarantees of a database transaction.'}],
    'oop': [{'q': 'Explain the four pillars of OOP.', 'points': ['encapsulation', 'inheritance', 'polymorphism', 'abstraction', 'class', 'object'], 'hint': 'Encapsulation, inheritance, polymorphism and abstraction, each with a one line example.'}],
    'operating systems': [{'q': 'What is the difference between a process and a thread?', 'points': ['process', 'thread', 'memory', 'share', 'lightweight', 'context switch', 'independent'], 'hint': 'A process has its own memory; threads inside a process share memory and are lighter.'}],
    'computer networks': [{'q': 'What happens when you type a URL in the browser?', 'points': ['dns', 'ip', 'tcp', 'http', 'server', 'request', 'response', 'render'], 'hint': 'DNS lookup, TCP connection, HTTP request, server response, browser renders the page.'}],
    'default': [{'q': 'Explain a technical topic you know well in simple words.', 'points': ['what', 'why', 'example', 'use', 'work'], 'hint': 'Say what it is, why it is used, how it works and give one example.'}],
}


def tech_for(skill_names):
    """Pick up to two tech questions that match the student's skills."""
    from .textutil import norm
    out = []
    for s in skill_names:
        key = norm(s)
        for k, qs in TECH_QUESTIONS.items():
            if k != 'default' and (k == key or k in key.split()):
                for q in qs:
                    if q not in out:
                        out.append(q)
    return out or TECH_QUESTIONS['default']
