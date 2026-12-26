import type { TicketContent } from '../../../types/curriculum';

export const u3_1: TicketContent = {
  id: 'u3-1',
  unitId: 'u3',
  order: 1,
  title: 'Create an SQLite table',
  filename: 'app.py',
  language: 'python',
  mode: 'python',
  defaultPath: '/',
  request:
    'In-memory Python lists disappear whenever the server restarts. Create an SQLite `notices` table with `id`, `title`, and `category` columns so notices can be stored permanently.',
  learn: {
    summary: [
      '**SQLite** stores a full relational database inside a single file (no server to install). Python includes the built-in `sqlite3` module.',
      'Use `CREATE TABLE IF NOT EXISTS notices (...)` with `id INTEGER PRIMARY KEY AUTOINCREMENT` and `title TEXT NOT NULL`. Always call `conn.commit()` and `conn.close()`.',
    ],
    exampleLabel: 'Example: creating a table in SQLite',
    exampleCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("""
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
    )
""")
conn.commit()`,
    flow: {
      includeDatabase: true,
      captions: [
        '1. Browser requests a notice board page.',
        '2. Flask matches the route rule.',
        '3. Route function calls SQLite via `sqlite3`.',
        '4. SQLite reads or writes rows in the `notices` table.',
        '5. Template formats the database rows as HTML.',
        '6. Browser receives persistent notice data.',
      ],
    },
  },
  predict: {
    question: 'Why do we write `IF NOT EXISTS` inside `CREATE TABLE IF NOT EXISTS notices (...)`?',
    options: [
      'It deletes old rows automatically',
      'It avoids crashing with OperationalError if the app runs twice',
      'It makes SELECT queries faster',
    ],
    correctIndex: 1,
    explanation:
      'Without `IF NOT EXISTS`, running the setup script a second time raises `OperationalError: table notices already exists`.',
  },
  starterCode: `import sqlite3

def init_db(db_path=":memory:"):
    conn = sqlite3.connect(db_path)
    # TODO: Execute CREATE TABLE IF NOT EXISTS notices with columns:
    # - id INTEGER PRIMARY KEY AUTOINCREMENT
    # - title TEXT NOT NULL
    # - category TEXT DEFAULT 'General'
    conn.commit()
    return conn

conn = init_db()
tables = conn.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='notices'"
).fetchall()
print("Tables found:", tables)
`,
  solutionCode: `import sqlite3

def init_db(db_path=":memory:"):
    conn = sqlite3.connect(db_path)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS notices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            category TEXT DEFAULT 'General'
        )
    """)
    conn.commit()
    return conn

conn = init_db()
tables = conn.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='notices'"
).fetchall()
print("Tables found:", tables)
`,
  checkPreviews: [
    { id: 'table-exists', label: 'Table "notices" is created in SQLite' },
    { id: 'columns', label: 'Has id, title, and category columns' },
    { id: 'idempotent', label: 'Calling init_db() twice does not crash (IF NOT EXISTS)' },
    { id: 'notnull', label: 'title column rejects NULL values (NOT NULL)' },
  ],
  checkScript: `
def run_checks(ns, stdout):
    import sqlite3
    fn = ns.get("init_db")
    if not callable(fn):
        return [{"id": "fn", "label": "init_db exists", "passed": False, "detail": "Keep def init_db(db_path=':memory:'):"}]
    conn = fn(":memory:")
    t = conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='notices'").fetchone()
    cols = {row[1]: row for row in conn.execute("PRAGMA table_info(notices)").fetchall()} if t else {}
    idempotent = False
    try:
        conn.execute("CREATE TABLE IF NOT EXISTS notices (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, category TEXT DEFAULT 'General')")
        idempotent = True
    except Exception:
        idempotent = False

    notnull_ok = False
    if "title" in cols:
        try:
            conn.execute("INSERT INTO notices (title) VALUES (NULL)")
        except sqlite3.IntegrityError:
            notnull_ok = True

    return [
        {
            "id": "table-exists",
            "label": 'Table "notices" is created in SQLite',
            "passed": t is not None,
            "detail": "Run CREATE TABLE IF NOT EXISTS notices (...) inside init_db().",
        },
        {
            "id": "columns",
            "label": "Has id, title, and category columns",
            "passed": {"id", "title", "category"}.issubset(set(cols.keys())),
            "detail": f"Found columns: {list(cols.keys())}.",
        },
        {
            "id": "idempotent",
            "label": "Calling init_db() twice does not crash (IF NOT EXISTS)",
            "passed": t is not None and idempotent,
            "detail": "Include IF NOT EXISTS in your CREATE TABLE statement.",
        },
        {
            "id": "notnull",
            "label": "title column rejects NULL values (NOT NULL)",
            "passed": notnull_ok,
            "detail": "Define title TEXT NOT NULL so blank NULL titles are blocked by SQLite.",
        },
    ]
`,
  hints: [
    'Use `conn.execute("""CREATE TABLE IF NOT EXISTS notices ( ... )""")`.',
    'Define `id INTEGER PRIMARY KEY AUTOINCREMENT`, `title TEXT NOT NULL`, and `category TEXT DEFAULT \'General\'`.',
    'Call `conn.commit()` before `return conn`.',
  ],
  examNote: {
    definition:
      'A **primary key** uniquely identifies every row in a relational table. `NOT NULL` enforces that a column must always store a value.',
    likelyQuestion:
      'What does `INTEGER PRIMARY KEY AUTOINCREMENT` mean in SQLite?',
    modelAnswer:
      'It assigns each new row a unique, automatically increasing integer ID so rows can be referenced unambiguously for updates and deletes.',
  },
};
