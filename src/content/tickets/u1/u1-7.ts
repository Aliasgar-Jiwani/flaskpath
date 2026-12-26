import type { TicketContent } from '../../../types/curriculum';

export const u1_7: TicketContent = {
  id: 'u1-7',
  unitId: 'u1',
  order: 7,
  title: 'Move logic into functions and a module',
  filename: 'app.py',
  language: 'python',
  mode: 'python',
  defaultPath: '/',
  request:
    'Copy-pasting filtering loops makes the app hard to maintain. Import `filter_by_category` from the helper module `notice_utils.py` and write `format_notice(notice)` so CampusBoard stays modular.',
  learn: {
    summary: [
      'A **function** (`def ...`) bundles reusable logic under a clear name. A **module** is simply another `.py` file (here `notice_utils.py`) that you import with `from notice_utils import filter_by_category`.',
      'Keeping helper code in modules prevents duplication and prepares your project for real Flask apps where routes, models, and helpers live in separate files.',
    ],
    exampleLabel: 'Example: importing a helper from a module',
    exampleCode: `from notice_utils import filter_by_category

def format_notice(n):
    return f"[{n['category'].upper()}] {n['title']}"`,
  },
  predict: {
    question: 'What is a Python **module**?',
    options: [
      'A special browser plugin',
      'A `.py` file containing reusable functions, classes, or variables',
      'Only packages downloaded from PyPI',
    ],
    correctIndex: 1,
    explanation:
      'Any `.py` file you save and import (such as `notice_utils.py`) is a Python module.',
  },
  extraFiles: {
    'notice_utils.py': `def filter_by_category(notices, category):
    """Return notices matching the given category (case-insensitive)."""
    target = category.strip().lower()
    return [n for n in notices if n.get("category", "").lower() == target]
`,
  },
  starterCode: `# TODO 1: Import filter_by_category from notice_utils

NOTICES = [
    {"title": "Mid-Sem Schedule", "category": "Exam"},
    {"title": "Python Lab Viva", "category": "Lab"},
    {"title": "Practical Timetable", "category": "Exam"},
]

def format_notice(notice):
    # TODO 2: Return a string in the format "[EXAM] Mid-Sem Schedule"
    return ""

# TODO 3: Call filter_by_category(NOTICES, "Exam") and store in exam_notices
exam_notices = []

for n in exam_notices:
    print(format_notice(n))
`,
  solutionCode: `from notice_utils import filter_by_category

NOTICES = [
    {"title": "Mid-Sem Schedule", "category": "Exam"},
    {"title": "Python Lab Viva", "category": "Lab"},
    {"title": "Practical Timetable", "category": "Exam"},
]

def format_notice(notice):
    return f"[{notice['category'].upper()}] {notice['title']}"

exam_notices = filter_by_category(NOTICES, "Exam")

for n in exam_notices:
    print(format_notice(n))
`,
  checkPreviews: [
    { id: 'imported', label: 'Imports filter_by_category from notice_utils' },
    { id: 'format-fn', label: 'format_notice returns "[CATEGORY] Title"' },
    { id: 'filtered', label: 'exam_notices contains only the 2 Exam notices' },
    { id: 'printed', label: 'Prints both formatted Exam notices' },
  ],
  checkScript: `
def run_checks(ns, stdout):
    fmt = ns.get("format_notice")
    en = ns.get("exam_notices", [])
    has_import = callable(ns.get("filter_by_category"))
    fmt_ok = callable(fmt) and fmt({"title": "Demo", "category": "lab"}) == "[LAB] Demo"
    return [
        {
            "id": "imported",
            "label": "Imports filter_by_category from notice_utils",
            "passed": has_import,
            "detail": "Add: from notice_utils import filter_by_category",
        },
        {
            "id": "format-fn",
            "label": 'format_notice returns "[CATEGORY] Title"',
            "passed": fmt_ok,
            "detail": "Use f\"[{notice['category'].upper()}] {notice['title']}\".",
        },
        {
            "id": "filtered",
            "label": "exam_notices contains only the 2 Exam notices",
            "passed": isinstance(en, list) and len(en) == 2 and all(x.get("category") == "Exam" for x in en),
            "detail": "Call filter_by_category(NOTICES, 'Exam').",
        },
        {
            "id": "printed",
            "label": "Prints both formatted Exam notices",
            "passed": "[EXAM] Mid-Sem Schedule" in stdout and "[EXAM] Practical Timetable" in stdout,
            "detail": f"Output was: {stdout.strip()!r}.",
        },
    ]
`,
  hints: [
    'At line 1, write `from notice_utils import filter_by_category`.',
    'Inside `format_notice(notice)`, return `f"[{notice[\'category\'].upper()}] {notice[\'title\']}"`.',
    'Replace `exam_notices = []` with `exam_notices = filter_by_category(NOTICES, "Exam")`.',
  ],
  examNote: {
    definition:
      'A **module** is a Python file that organizes reusable functions and constants so other files can import them without repeating code.',
    likelyQuestion:
      'Compare `import notice_utils` and `from notice_utils import filter_by_category`.',
    modelAnswer:
      '`import notice_utils` imports the whole module so you call `notice_utils.filter_by_category(...)`. `from notice_utils import filter_by_category` brings just that function into the current namespace.',
  },
};
