import type { TicketContent } from '../../../types/curriculum';

export const u4_6: TicketContent = {
  id: 'u4-6',
  unitId: 'u4',
  order: 6,
  title: 'Git and GitHub (guided steps)',
  filename: 'app.py',
  language: 'python',
  mode: 'python',
  defaultPath: '/',
  request:
    'Before deploying CampusBoard, verify your project is ready for GitHub! Complete the `.gitignore` rules (so secrets & virtualenvs never leak), `requirements.txt`, and the ordered Git commands list.',
  learn: {
    summary: [
      'A clean Git repository **never commits** `.env` secrets, `venv/` folders, `__pycache__/`, or local `.db` files with real user data — put them in `.gitignore`.',
      'Standard first push workflow: `git init` → `git add .` → `git commit -m "..."` → `git push -u origin main`. Always include `requirements.txt` so cloud hosts know which packages to install.',
    ],
    exampleLabel: 'Example: essential .gitignore entries for Flask',
    exampleCode: `venv/
__pycache__/
.env
*.db`,
  },
  predict: {
    question: 'Which file should NEVER be pushed to a public GitHub repository?',
    options: ['requirements.txt', '.env (containing SECRET_KEY / passwords)', 'README.md'],
    correctIndex: 1,
    explanation:
      'Never commit `.env` or secret keys to GitHub — bots scan public repos within seconds. List `.env` inside `.gitignore`.',
  },
  starterCode: `# Prepare your CampusBoard repository checklist before pushing to GitHub.

# TODO 1: Add ".env", "venv/", "__pycache__/", and "*.db" to gitignore_entries
gitignore_entries = [
    "*.pyc",
]

# TODO 2: Add "flask" and "gunicorn" to requirements
requirements = []

# TODO 3: Put the 4 Git steps in the right order:
# "git init", "git add .", "git commit -m 'Initial commit'", "git push -u origin main"
git_steps = []

print("Ignored:", gitignore_entries)
print("Requirements:", requirements)
print("Steps:", " -> ".join(git_steps))
`,
  solutionCode: `# Prepare your CampusBoard repository checklist before pushing to GitHub.

gitignore_entries = [
    "*.pyc",
    ".env",
    "venv/",
    "__pycache__/",
    "*.db",
]

requirements = [
    "flask",
    "gunicorn",
]

git_steps = [
    "git init",
    "git add .",
    "git commit -m 'Initial commit'",
    "git push -u origin main",
]

print("Ignored:", gitignore_entries)
print("Requirements:", requirements)
print("Steps:", " -> ".join(git_steps))
`,
  checkPreviews: [
    { id: 'gitignore', label: '.gitignore blocks .env, venv/, __pycache__/, and *.db' },
    { id: 'reqs', label: 'requirements includes flask and gunicorn' },
    { id: 'steps', label: 'Git commands follow init → add → commit → push order' },
  ],
  checkScript: `
def run_checks(ns, stdout):
    gi = [str(x).strip() for x in ns.get("gitignore_entries", [])]
    reqs = [str(x).strip().lower() for x in ns.get("requirements", [])]
    steps = [str(x).strip().lower() for x in ns.get("git_steps", [])]

    gi_ok = all(item in gi for item in [".env", "venv/", "__pycache__/", "*.db"])
    req_ok = any("flask" in r for r in reqs) and any("gunicorn" in r for r in reqs)

    order_ok = False
    if len(steps) >= 4:
        order_ok = (
            "init" in steps[0]
            and "add" in steps[1]
            and "commit" in steps[2]
            and "push" in steps[3]
        )

    return [
        {
            "id": "gitignore",
            "label": ".gitignore blocks .env, venv/, __pycache__/, and *.db",
            "passed": gi_ok,
            "detail": f"Current entries: {gi}.",
        },
        {
            "id": "reqs",
            "label": "requirements includes flask and gunicorn",
            "passed": req_ok,
            "detail": f"Current requirements: {reqs}. Gunicorn serves Flask in production.",
        },
        {
            "id": "steps",
            "label": "Git commands follow init → add → commit → push order",
            "passed": order_ok,
            "detail": f"Current steps: {steps}.",
        },
    ]
`,
  hints: [
    'Add `".env"`, `"venv/"`, `"__pycache__/"`, and `"*.db"` inside `gitignore_entries`.',
    'Add `"flask"` and `"gunicorn"` to `requirements` (in real projects you generate this with `pip freeze > requirements.txt`).',
    'Order `git_steps` as `git init`, `git add .`, `git commit -m \'Initial commit\'`, `git push -u origin main`.',
  ],
  examNote: {
    definition:
      '**Git** is a distributed version control system that tracks code changes locally. **GitHub** hosts remote Git repositories for backup, collaboration, and deployment.',
    likelyQuestion:
      'Explain the purpose of `.gitignore` and `requirements.txt` in a Flask GitHub project.',
    modelAnswer:
      '`.gitignore` keeps secrets (`.env`), virtual environments (`venv/`), and cache files out of Git history. `requirements.txt` lists exact Python dependencies so others and cloud hosts can reproduce the environment.',
  },
};
