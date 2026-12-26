import type { TicketContent } from '../../../types/curriculum';

export const u4_2: TicketContent = {
  id: 'u4-2',
  unitId: 'u4',
  order: 2,
  title: 'Stop SQL injection',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/search?q=Exam',
  request:
    'A search query like `\' OR \'1\'=\'1` dumps EVERY hidden draft notice from SQLite because the query uses string interpolation! Fix `/search` to use a parameterised `?` query.',
  learn: {
    summary: [
      '**SQL Injection (SQLi)** happens when untrusted input is glued straight into a SQL string (`f"WHERE title LIKE \'%{q}%\'"`). Quotes inside `q` alter the SQL command itself!',
      'Using a **parameterised query** (`WHERE title LIKE ?` with `(f"%{q}%",)` passed separately) tells SQLite to treat user input strictly as **data**, never as SQL instructions.',
    ],
    exampleLabel: 'Example: safe parameterised LIKE search',
    exampleCode: `pattern = f"%{q}%"
rows = conn.execute(
    "SELECT title FROM notices WHERE published = 1 AND title LIKE ?",
    (pattern,),
).fetchall()`,
  },
  predict: {
    question: 'Why does `f"SELECT * FROM notices WHERE title = \'{q}\'"` break security when `q = "\' OR \'1\'=\'1"`?',
    options: [
      'Because SQLite ignores single quotes',
      'Because `\'1\'=\'1\'` is always true, turning the WHERE filter into "return every row"',
      'Because f-strings are slower',
    ],
    correctIndex: 1,
    explanation:
      'String concatenation lets attackers close your quote and inject SQL logic (`OR \'1\'=\'1`), bypassing `published = 1` or even deleting data.',
  },
  starterCode: `import sqlite3
from flask import Flask, request

app = Flask(__name__)

def get_db():
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    conn.execute("CREATE TABLE notices (id INTEGER PRIMARY KEY, title TEXT, published INTEGER)")
    conn.executemany(
        "INSERT INTO notices (title, published) VALUES (?, ?)",
        [
            ("Mid-Sem Exam Timetable", 1),
            ("AI Hackathon Friday", 1),
            ("SECRET DRAFT: Teacher Salary Review", 0),
        ],
    )
    return conn

@app.route("/search")
def search():
    q = request.args.get("q", "")
    conn = get_db()
    # VULNERABLE: String interpolation allows SQL injection!
    # TODO: Replace with a parameterised query using ? placeholder:
    # "SELECT title FROM notices WHERE published = 1 AND title LIKE ?"
    sql = f"SELECT title FROM notices WHERE published = 1 AND title LIKE '%{q}%'"
    rows = conn.execute(sql).fetchall()
    conn.close()
    items = "".join(f"<li>{r['title']}</li>" for r in rows)
    return f"<h1>Search results for: {q}</h1><ul>{items or '<li>No matches</li>'}</ul>"
`,
  solutionCode: `import sqlite3
from flask import Flask, request

app = Flask(__name__)

def get_db():
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    conn.execute("CREATE TABLE notices (id INTEGER PRIMARY KEY, title TEXT, published INTEGER)")
    conn.executemany(
        "INSERT INTO notices (title, published) VALUES (?, ?)",
        [
            ("Mid-Sem Exam Timetable", 1),
            ("AI Hackathon Friday", 1),
            ("SECRET DRAFT: Teacher Salary Review", 0),
        ],
    )
    return conn

@app.route("/search")
def search():
    q = request.args.get("q", "")
    conn = get_db()
    rows = conn.execute(
        "SELECT title FROM notices WHERE published = 1 AND title LIKE ?",
        (f"%{q}%",),
    ).fetchall()
    conn.close()
    items = "".join(f"<li>{r['title']}</li>" for r in rows)
    return f"<h1>Search results for: {q}</h1><ul>{items or '<li>No matches</li>'}</ul>"
`,
  checkPreviews: [
    { id: 'normal-search', label: 'GET /search?q=Exam finds Mid-Sem Exam Timetable' },
    { id: 'blocks-sqli', label: "Attack query ' OR '1'='1 does NOT leak SECRET DRAFT" },
    { id: 'blocks-empty', label: 'Attack query returns no matching public notices' },
  ],
  checkScript: `
def run_checks(client):
    r_norm = client.get("/search?q=Exam")
    b_norm = r_norm.get_data(as_text=True)

    r_atk = client.get("/search?q=%27%20OR%20%271%27=%271")
    b_atk = r_atk.get_data(as_text=True)

    return [
        {
            "id": "normal-search",
            "label": "GET /search?q=Exam finds Mid-Sem Exam Timetable",
            "passed": r_norm.status_code == 200 and "Mid-Sem Exam Timetable" in b_norm,
            "detail": f"Status {r_norm.status_code}. Expected Exam notice.",
        },
        {
            "id": "blocks-sqli",
            "label": "Attack query ' OR '1'='1 does NOT leak SECRET DRAFT",
            "passed": r_atk.status_code == 200 and "SECRET DRAFT" not in b_atk,
            "detail": "Use ? placeholder instead of f-string interpolation in SQL!",
        },
        {
            "id": "blocks-empty",
            "label": "Attack query returns no matching public notices",
            "passed": r_atk.status_code == 200 and "AI Hackathon" not in b_atk,
            "detail": "With parameterised LIKE ?, literal quotes do not match any title.",
        },
    ]
`,
  hints: [
    'Delete the f-string SQL line completely.',
    'Write `conn.execute("SELECT title FROM notices WHERE published = 1 AND title LIKE ?", (f"%{q}%",)).fetchall()`.',
    'Notice the trailing comma in `(f"%{q}%",)` to pass a 1-element tuple to `sqlite3`.',
  ],
  examNote: {
    definition:
      '**SQL Injection (SQLi)** exploits unsafe concatenation of user input into SQL queries, allowing attackers to read, modify, or delete unintended database records.',
    likelyQuestion:
      'What is the single most effective defence against SQL injection in Python/Flask apps?',
    modelAnswer:
      'Always use **parameterised queries** (prepared statements with `?` placeholders in SQLite or `%s` in MySQL/PostgreSQL), or an ORM that generates parameterised queries automatically.',
  },
};
