import type { TicketContent } from '../../../types/curriculum';

export const u1_8: TicketContent = {
  id: 'u1-8',
  unitId: 'u1',
  order: 8,
  title: 'Meet web frameworks: static HTML vs dynamic Python',
  filename: 'app.py',
  language: 'python',
  mode: 'python',
  defaultPath: '/',
  request:
    'Before starting **Flask** in Unit II, see *why* developers use web frameworks! Build a simple Python function `make_greeting(name)` and match each framework trait (`Flask` vs `Django`) in plain Python — no Flask code yet.',
  learn: {
    summary: [
      'A plain `.html` file always shows the exact same words to every student. A **Python web framework** runs code on the server to build fresh HTML dynamically — greeting each student by name or showing live notice counts.',
      'Two popular Python frameworks in your syllabus are **Flask** (small, beginner-friendly **micro-framework**) and **Django** (large, **batteries-included** framework with built-in admin and ORM). We start coding Flask in Unit II!',
    ],
    exampleLabel: 'Example: dynamic greeting with plain Python',
    exampleCode: `def welcome(student):
    return f"<h1>Welcome, {student}!</h1>"

print(welcome("Aarav"))
print(welcome("Priya"))`,
  },
  predict: {
    question: 'Which Python web framework is known as a lightweight **micro-framework**?',
    options: ['Flask', 'Django', 'Bootstrap'],
    correctIndex: 0,
    explanation:
      '**Flask** is a micro-framework — minimal and easy to learn first. **Django** is batteries-included, and **Bootstrap** is a CSS framework.',
  },
  starterCode: `# Compare static HTML with dynamic Python output — no Flask yet!
# (Read Unit I's "Django vs Flask" page anytime to compare them.)

# TODO 1: Complete make_greeting(student_name) so it returns:
# "Welcome to CampusBoard, <student_name>!"
def make_greeting(student_name):
    return "Welcome to CampusBoard!"

# TODO 2: Label each syllabus framework correctly ("Flask" or "Django")
micro_framework = ""
batteries_included_framework = ""

print(make_greeting("Priya"))
print(make_greeting("Rohan"))
print("Micro:", micro_framework, "| Batteries-included:", batteries_included_framework)
`,
  solutionCode: `def make_greeting(student_name):
    return f"Welcome to CampusBoard, {student_name}!"

micro_framework = "Flask"
batteries_included_framework = "Django"

print(make_greeting("Priya"))
print(make_greeting("Rohan"))
print("Micro:", micro_framework, "| Batteries-included:", batteries_included_framework)
`,
  checkPreviews: [
    { id: 'dynamic-fn', label: 'make_greeting inserts the student name dynamically' },
    { id: 'flask-label', label: 'Identifies micro_framework as "Flask"' },
    { id: 'django-label', label: 'Identifies batteries_included_framework as "Django"' },
    { id: 'printed', label: 'Prints personalised greetings for Priya and Rohan' },
  ],
  checkScript: `
def run_checks(ns, stdout):
    fn = ns.get("make_greeting")
    micro = str(ns.get("micro_framework", "")).strip()
    batt = str(ns.get("batteries_included_framework", "")).strip()
    fn_ok = callable(fn) and fn("Ananya") == "Welcome to CampusBoard, Ananya!" and fn("Dev") == "Welcome to CampusBoard, Dev!"
    return [
        {
            "id": "dynamic-fn",
            "label": "make_greeting inserts the student name dynamically",
            "passed": fn_ok,
            "detail": 'Return f"Welcome to CampusBoard, {student_name}!" from make_greeting.',
        },
        {
            "id": "flask-label",
            "label": 'Identifies micro_framework as "Flask"',
            "passed": micro.lower() == "flask",
            "detail": f'Got {micro!r}. Flask is the lightweight micro-framework.',
        },
        {
            "id": "django-label",
            "label": 'Identifies batteries_included_framework as "Django"',
            "passed": batt.lower() == "django",
            "detail": f'Got {batt!r}. Django is the batteries-included framework.',
        },
        {
            "id": "printed",
            "label": "Prints personalised greetings for Priya and Rohan",
            "passed": "Priya" in stdout and "Rohan" in stdout,
            "detail": f"Output was: {stdout.strip()!r}.",
        },
    ]
`,
  hints: [
    'Use an f-string inside `make_greeting`: `return f"Welcome to CampusBoard, {student_name}!"`.',
    'Set `micro_framework = "Flask"`.',
    'Set `batteries_included_framework = "Django"`. Next stop: Unit II, where you write your first real Flask app!',
  ],
  examNote: {
    definition:
      'A **web framework** provides ready-made tools for handling URLs, HTML templates, forms, and security so Python developers can build dynamic websites faster.',
    likelyQuestion:
      'Why do we need web frameworks? Name two popular Python web frameworks and distinguish between them.',
    modelAnswer:
      'Frameworks avoid rewriting low-level HTTP handling. **Flask** is a minimal micro-framework ideal for learning and APIs; **Django** is a batteries-included framework with built-in ORM, admin panel, and authentication.',
  },
};
