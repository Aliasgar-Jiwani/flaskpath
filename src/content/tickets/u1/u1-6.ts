import type { TicketContent } from '../../../types/curriculum';

export const u1_6: TicketContent = {
  id: 'u1-6',
  unitId: 'u1',
  order: 6,
  title: 'Filter notices with conditions and loops',
  filename: 'app.py',
  language: 'python',
  mode: 'python',
  isBugClinic: true,
  defaultPath: '/',
  request:
    'Bug Clinic! The urgent-notice filter is broken — it uses `=` instead of `==` or includes non-urgent items and prints the wrong count. Fix the loop so `urgent_titles` holds only urgent notice titles.',
  learn: {
    summary: [
      'A `for` loop steps through every dictionary in a list. Combine it with an `if` condition to keep only items that match your filter.',
      'Remember Python’s comparison operator is `==` (double equals), not `=` (assignment). Use `.append(...)` to build a filtered list cleanly.',
    ],
    exampleLabel: 'Example: filtering a list of dicts',
    exampleCode: `urgent = []
for n in notices:
    if n["urgent"] == True and n["views"] >= 50:
        urgent.append(n["title"])`,
  },
  predict: {
    question: 'What happens if you accidentally write `if n["urgent"] = True:` in Python?',
    options: ['It sets urgent to True and runs the block', 'It raises a SyntaxError', 'It prints False'],
    correctIndex: 1,
    explanation:
      'Single `=` is assignment. Inside an `if` condition Python requires `==` (or simply `if n["urgent"]:`), otherwise it raises a `SyntaxError`.',
  },
  starterCode: `notices = [
    {"title": "Exam Hall Changed", "urgent": True},
    {"title": "Canteen Menu Updated", "urgent": False},
    {"title": "Fee Deadline Tomorrow", "urgent": True},
    {"title": "Photography Club Meetup", "urgent": False},
]

urgent_titles = []

# BUG CLINIC: Fix the condition so ONLY urgent notices are appended!
for n in notices:
    if n["urgent"] == False:
        urgent_titles.append(n["title"])

print("Urgent count:", len(urgent_titles))
for title in urgent_titles:
    print("-", title)
`,
  solutionCode: `notices = [
    {"title": "Exam Hall Changed", "urgent": True},
    {"title": "Canteen Menu Updated", "urgent": False},
    {"title": "Fee Deadline Tomorrow", "urgent": True},
    {"title": "Photography Club Meetup", "urgent": False},
]

urgent_titles = []

for n in notices:
    if n["urgent"]:
        urgent_titles.append(n["title"])

print("Urgent count:", len(urgent_titles))
for title in urgent_titles:
    print("-", title)
`,
  checkPreviews: [
    { id: 'count', label: 'urgent_titles contains exactly 2 notices' },
    { id: 'includes', label: 'Includes "Exam Hall Changed" and "Fee Deadline Tomorrow"' },
    { id: 'excludes', label: 'Excludes non-urgent notices' },
    { id: 'printed', label: 'Prints "Urgent count: 2"' },
  ],
  checkScript: `
def run_checks(ns, stdout):
    ut = ns.get("urgent_titles", [])
    return [
        {
            "id": "count",
            "label": "urgent_titles contains exactly 2 notices",
            "passed": isinstance(ut, list) and len(ut) == 2,
            "detail": f"Got {len(ut)} items: {ut}.",
        },
        {
            "id": "includes",
            "label": 'Includes "Exam Hall Changed" and "Fee Deadline Tomorrow"',
            "passed": "Exam Hall Changed" in ut and "Fee Deadline Tomorrow" in ut,
            "detail": "Check your if condition inside the for loop.",
        },
        {
            "id": "excludes",
            "label": "Excludes non-urgent notices",
            "passed": "Canteen Menu Updated" not in ut and "Photography Club Meetup" not in ut,
            "detail": "The starter code checked == False instead of True!",
        },
        {
            "id": "printed",
            "label": 'Prints "Urgent count: 2"',
            "passed": "Urgent count: 2" in stdout,
            "detail": f"Output was: {stdout.strip()!r}.",
        },
    ]
`,
  hints: [
    'Look at line 12: `if n["urgent"] == False:` selects the *non-urgent* notices by mistake!',
    'Change that line to `if n["urgent"] == True:` (or simply `if n["urgent"]:`).',
    'Keep the `print("Urgent count:", len(urgent_titles))` line so the summary shows `2`.',
  ],
  examNote: {
    definition:
      'Control flow statements (`if` / `elif` / `else`, `for`, `while`) decide which code runs and how many times, using indentation (4 spaces) to define blocks.',
    likelyQuestion:
      'Write a short Python snippet using a `for` loop and `if` condition (or list comprehension) to filter urgent notices.',
    modelAnswer:
      '`urgent = [n["title"] for n in notices if n["urgent"]]` (equivalent to looping with `if n["urgent"]: urgent.append(n["title"])`).',
  },
};
