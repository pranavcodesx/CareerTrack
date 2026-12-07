"""Small text helpers shared by the AI features (no external ML libraries needed)."""
import math
import re
from collections import Counter

STOP = set('a an the and or of to in on for with at by from as is are be this that it its your you we our their will can have has had '
           'not but if into over under about using use used work working experience years year good strong knowledge ability skills skill '
           'role responsibilities requirements required preferred must should etc also more other such any all new based'.split())

ALIASES = {
    'js': 'javascript', 'node': 'node.js', 'nodejs': 'node.js', 'reactjs': 'react', 'react.js': 'react', 'ml': 'machine learning',
    'ai': 'artificial intelligence', 'py': 'python', 'cpp': 'c++', 'postgres': 'postgresql', 'mongo': 'mongodb', 'k8s': 'kubernetes',
    'dsa': 'data structures', 'ds': 'data structures', 'oops': 'oop', 'html5': 'html', 'css3': 'css', 'ts': 'typescript',
    'vuejs': 'vue', 'angularjs': 'angular', 'amazon web services': 'aws', 'ms excel': 'excel', 'power-bi': 'power bi', 'powerbi': 'power bi',
    'scikit learn': 'scikit-learn', 'sklearn': 'scikit-learn', 'dl': 'deep learning', 'nlp': 'natural language processing',
}

# Skills the resume analyser looks for (job and student skills from the database are added at run time).
KNOWN_SKILLS = [
    'python', 'java', 'javascript', 'typescript', 'c', 'c++', 'c#', 'go', 'rust', 'php', 'ruby', 'kotlin', 'swift', 'dart', 'r', 'matlab', 'sql',
    'html', 'css', 'react', 'angular', 'vue', 'next.js', 'node.js', 'express', 'django', 'flask', 'fastapi', 'spring boot', 'laravel', 'bootstrap', 'tailwind',
    'mysql', 'postgresql', 'mongodb', 'sqlite', 'redis', 'firebase', 'oracle',
    'git', 'github', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'linux', 'jenkins', 'ci/cd', 'terraform', 'nginx',
    'machine learning', 'deep learning', 'natural language processing', 'computer vision', 'tensorflow', 'pytorch', 'scikit-learn',
    'pandas', 'numpy', 'power bi', 'tableau', 'excel', 'data analysis', 'data visualization', 'statistics',
    'data structures', 'algorithms', 'oop', 'dbms', 'operating systems', 'computer networks', 'rest api', 'graphql', 'microservices', 'system design',
    'selenium', 'junit', 'postman', 'manual testing', 'automation testing', 'jira', 'agile',
    'embedded c', 'arduino', 'raspberry pi', 'microcontroller', 'iot', 'rtos', 'vhdl', 'verilog', 'pcb design', 'plc', 'scada',
    'autocad', 'solidworks', 'catia', 'ansys', 'revit', 'staad pro', 'etabs', 'primavera', '3d printing',
    'android', 'flutter', 'react native', 'cybersecurity', 'ethical hacking', 'networking', 'figma', 'ui/ux',
    'communication', 'teamwork', 'leadership', 'problem solving', 'time management', 'public speaking',
]


def norm(skill):
    s = re.sub(r'\s+', ' ', str(skill or '').strip().lower())
    return ALIASES.get(s, s)


def tokens(text):
    words = re.findall(r"[a-z0-9][a-z0-9+#.]*", str(text or '').lower())
    out = []
    for w in words:
        w = w.strip('.')
        w = ALIASES.get(w, w)
        if len(w) > 1 and w not in STOP and not w.isdigit():
            out.append(w)
    return out


def tfidf(docs):
    """docs: list of token lists. Returns one {term: weight} vector per document."""
    n = len(docs)
    df = Counter(t for d in docs for t in set(d))
    idf = {t: math.log((1 + n) / (1 + c)) + 1 for t, c in df.items()}
    vecs = []
    for d in docs:
        tf = Counter(d)
        total = sum(tf.values()) or 1
        vecs.append({t: (c / total) * idf[t] for t, c in tf.items()})
    return vecs


def cosine(a, b):
    if not a or not b:
        return 0.0
    dot = sum(v * b.get(t, 0.0) for t, v in a.items())
    na = math.sqrt(sum(v * v for v in a.values()))
    nb = math.sqrt(sum(v * v for v in b.values()))
    return dot / (na * nb) if na and nb else 0.0


def clamp(x, lo=0.0, hi=1.0):
    return max(lo, min(hi, x))
