import type { TicketContent } from '../../../types/curriculum';

export const u1_5: TicketContent = {
  id: 'u1-5',
  unitId: 'u1',
  order: 5,
  title: 'Python setup, variables, types & operators',
  filename: 'app.py',
  language: 'python',
  mode: 'python',
  defaultPath: '/',
  request:
    'Now we start Python! On a real computer you install Python, create a folder, and check `python --version`. Here Python is already ready — store one notice using variables, check its types, and add up its views.',
  learn: {
    summary: [
      '**Environment setup tip:** On your laptop, install Python 3 from python.org, verify with `python --version`, and isolate each project using `python -m venv venv`.',
      'In Python, variables hold **text** (`str`), **whole numbers** (`int`), **decimals** (`float`), and **true/false** (`bool`). Use `+` and `/` operators to compute totals and averages.',
    ],
    exampleLabel: 'Example: checking Python + storing a notice',
    exampleCode: `import sys
print("Python:", sys.version.split()[0])

title = "Exam Schedule"   # str
views = 120               # int
is_urgent = True          # bool`,
  },
  predict: {
    question: 'On your laptop terminal, which command checks whether Python is installed?',
    options: ['python --version', 'install python.html', 'run server --check'],
    correctIndex: 0,
    explanation:
      '`python --version` (or `python3 --version` on Linux/macOS) prints your installed Python version so you know your environment is ready.',
  },
  starterCode: `import sys
print("Running Python version:", sys.version.split()[0])

# TODO 1: Fill in these notice variables with the right types:
# notice_title (str) -> "Python Practical Exam"
# is_urgent (bool) -> True
# views_morning (int) -> 85
# views_evening (int) -> 65
notice_title = ""
is_urgent = None
views_morning = 0
views_evening = 0

# TODO 2: Add views_morning + views_evening into total_views,
# and divide total_views by 2 for average_views.
total_views = 0
average_views = 0.0

print(f"{notice_title} | urgent={is_urgent} | total={total_views} | avg={average_views}")
`,
  solutionCode: `import sys
print("Running Python version:", sys.version.split()[0])

notice_title = "Python Practical Exam"
is_urgent = True
views_morning = 85
views_evening = 65

total_views = views_morning + views_evening
average_views = total_views / 2

print(f"{notice_title} | urgent={is_urgent} | total={total_views} | avg={average_views}")
`,
  checkPreviews: [
    { id: 'types', label: 'Uses str, bool, and int variable types correctly' },
    { id: 'total', label: 'Calculates total_views = 150' },
    { id: 'avg', label: 'Calculates average_views = 75.0' },
    { id: 'output', label: 'Prints notice title and 150 in output' },
  ],
  checkScript: `
def run_checks(ns, stdout):
    t = ns.get("notice_title")
    u = ns.get("is_urgent")
    m = ns.get("views_morning")
    e = ns.get("views_evening")
    tot = ns.get("total_views")
    avg = ns.get("average_views")
    return [
        {
            "id": "types",
            "label": "Uses str, bool, and int variable types correctly",
            "passed": isinstance(t, str) and len(t) > 0 and isinstance(u, bool) and isinstance(m, int) and isinstance(e, int),
            "detail": f"Got types: title={type(t).__name__}, urgent={type(u).__name__}, morning={type(m).__name__}.",
        },
        {
            "id": "total",
            "label": "Calculates total_views = 150",
            "passed": tot == 150,
            "detail": f"Got total_views={tot}. Set total_views = views_morning + views_evening.",
        },
        {
            "id": "avg",
            "label": "Calculates average_views = 75.0",
            "passed": avg == 75.0,
            "detail": f"Got average_views={avg}. Set average_views = total_views / 2.",
        },
        {
            "id": "output",
            "label": "Prints notice title and 150 in output",
            "passed": bool(t) and str(t) in stdout and "150" in stdout,
            "detail": f"Output was: {stdout.strip()!r}.",
        },
    ]
`,
  hints: [
    'Assign `notice_title = "Python Practical Exam"` and `is_urgent = True` (capital T!).',
    'Assign `views_morning = 85` and `views_evening = 65`.',
    'Set `total_views = views_morning + views_evening` and `average_views = total_views / 2`.',
  ],
  examNote: {
    definition:
      'A **virtual environment (`venv`)** is an isolated Python folder that keeps each project’s installed packages separate from the rest of your computer.',
    likelyQuestion:
      'List the steps to set up a Python project environment and name Python’s four basic data types.',
    modelAnswer:
      'Steps: 1) Install Python 3, 2) check `python --version`, 3) create virtual environment `python -m venv venv`, 4) activate it. Basic types: `int`, `float`, `str`, `bool`.',
  },
};
