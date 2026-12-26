import type { TicketContent } from '../../../types/curriculum';

export const u3_4: TicketContent = {
  id: 'u3-4',
  unitId: 'u3',
  order: 4,
  title: 'ORM basics',
  filename: 'app.py',
  language: 'python',
  mode: 'python',
  defaultPath: '/',
  request:
    'ORMs (like SQLAlchemy or Django ORM) map database tables to Python classes. Complete the tiny `Notice` model class with `.save()` and `.all()` methods backed by SQLite so routes work with objects instead of raw SQL.',
  learn: {
    summary: [
      'An **ORM (Object–Relational Mapper)** represents each **table** as a Python class, each **row** as an object instance, and each **column** as an attribute (like `notice.title`).',
      'Under the hood an ORM still executes safe parameterised SQL — you just write readable Python like `Notice(title="Viva").save()` and `Notice.all()`.',
    ],
    exampleLabel: 'Example: using an ORM-style model class',
    exampleCode: `Notice(title="Exam Tomorrow", category="Exam").save()
for n in Notice.all():
    print(n.id, n.title)`,
  },
  predict: {
    question: 'In an ORM, what does a **table** in SQL correspond to in Python?',
    options: ['A loop', 'A class (Model)', 'A CSS file'],
    correctIndex: 1,
    explanation:
      'In ORM design: **Table → Class**, **Row → Object instance**, and **Column → Attribute**.',
  },
  starterCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.row_factory = sqlite3.Row
conn.execute("""
    CREATE TABLE notices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT DEFAULT 'General'
    )
""")

class Notice:
    def __init__(self, title, category="General", id=None):
        self.id = id
        self.title = title
        self.category = category

    def save(self):
        # TODO 1: Insert (self.title, self.category) into notices,
        # set self.id = cur.lastrowid, and commit.
        return self

    @classmethod
    def all(cls):
        # TODO 2: Query all notices and return a list of Notice objects!
        return []

Notice("AI Seminar Friday", "Event").save()
Notice("Submit Journal", "Lab").save()

for item in Notice.all():
    print(f"#{item.id} [{item.category}] {item.title}")
`,
  solutionCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.row_factory = sqlite3.Row
conn.execute("""
    CREATE TABLE notices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT DEFAULT 'General'
    )
""")

class Notice:
    def __init__(self, title, category="General", id=None):
        self.id = id
        self.title = title
        self.category = category

    def save(self):
        cur = conn.execute(
            "INSERT INTO notices (title, category) VALUES (?, ?)",
            (self.title, self.category),
        )
        conn.commit()
        self.id = cur.lastrowid
        return self

    @classmethod
    def all(cls):
        rows = conn.execute("SELECT id, title, category FROM notices ORDER BY id").fetchall()
        return [cls(title=r["title"], category=r["category"], id=r["id"]) for r in rows]

Notice("AI Seminar Friday", "Event").save()
Notice("Submit Journal", "Lab").save()

for item in Notice.all():
    print(f"#{item.id} [{item.category}] {item.title}")
`,
  checkPreviews: [
    { id: 'save-sets-id', label: '.save() inserts into SQLite and assigns self.id' },
    { id: 'all-returns-objs', label: 'Notice.all() returns Notice object instances' },
    { id: 'prints', label: 'Prints both saved Notice records' },
  ],
  checkScript: `
def run_checks(ns, stdout):
    Notice = ns.get("Notice")
    if Notice is None:
        return [{"id": "cls", "label": "Notice class exists", "passed": False, "detail": "Keep class Notice."}]
    items = Notice.all()
    extra = Notice("Unit Check Test", "Exam").save()
    after = Notice.all()
    return [
        {
            "id": "save-sets-id",
            "label": ".save() inserts into SQLite and assigns self.id",
            "passed": isinstance(extra.id, int) and len(after) >= 3,
            "detail": f"Got id={extra.id}, total rows={len(after)}. Set self.id = cur.lastrowid and commit.",
        },
        {
            "id": "all-returns-objs",
            "label": "Notice.all() returns Notice object instances",
            "passed": len(items) >= 2 and all(isinstance(x, Notice) for x in items),
            "detail": "Return [cls(title=..., category=..., id=...) for r in rows].",
        },
        {
            "id": "prints",
            "label": "Prints both saved Notice records",
            "passed": "AI Seminar Friday" in stdout and "Submit Journal" in stdout,
            "detail": f"Output was: {stdout.strip()!r}.",
        },
    ]
`,
  hints: [
    'Inside `save(self)`, run `cur = conn.execute("INSERT INTO notices (title, category) VALUES (?, ?)", (self.title, self.category))`.',
    'Call `conn.commit()`, set `self.id = cur.lastrowid`, and `return self`.',
    'Inside `all(cls)`, fetch rows and return `[cls(title=r["title"], category=r["category"], id=r["id"]) for r in rows]`.',
  ],
  examNote: {
    definition:
      'An **ORM (Object–Relational Mapper)** such as SQLAlchemy or Django ORM bridges Python objects and SQL tables so developers can query databases using Python classes and methods.',
    likelyQuestion:
      'List two advantages and one trade-off of using an ORM instead of raw SQL.',
    modelAnswer:
      'Advantages: cleaner Python code, automatic parameterised queries (safer), and easier switching between SQLite/PostgreSQL/MySQL. Trade-off: slight overhead and complex queries can be harder to tune.',
  },
};
