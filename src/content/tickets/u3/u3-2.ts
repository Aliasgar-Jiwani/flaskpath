import type { TicketContent } from '../../../types/curriculum';

export const u3_2: TicketContent = {
  id: 'u3-2',
  unitId: 'u3',
  order: 2,
  title: 'Add and list notices (Create, Read)',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/',
  request:
    'Connect Flask directly to SQLite so notices survive reloads. Implement **Read** on `/` (`SELECT`) and **Create** on `POST /add` (`INSERT INTO ... VALUES (?, ?)`).',
  learn: {
    summary: [
      'Always use **parameterised queries** with `?` placeholders (`VALUES (?, ?)`) instead of string formatting. That keeps quotes safe and blocks SQL injection.',
      'Setting `conn.row_factory = sqlite3.Row` lets you access columns by name like `row["title"]` instead of fragile index numbers.',
    ],
    exampleLabel: 'Example: parameterised INSERT and SELECT',
    exampleCode: `conn.execute(
    "INSERT INTO notices (title, category) VALUES (?, ?)",
    (title, category),
)
conn.commit()
rows = conn.execute("SELECT id, title, category FROM notices ORDER BY id DESC").fetchall()`,
    flow: {
      includeDatabase: true,
      captions: [
        '1. Teacher submits a notice via POST `/add`.',
        '2. Flask routes POST `/add` to `add_notice()`.',
        '3. Function reads `request.form["title"]` and validates it.',
        '4. SQLite inserts the row using `?` placeholders and commits.',
        '5. Redirect triggers GET `/`, which runs `SELECT` and renders rows.',
        '6. Browser displays the newly persisted notice.',
      ],
    },
  },
  predict: {
    question: 'What happens if you forget `conn.commit()` after an `INSERT` in SQLite?',
    options: [
      'The row is saved automatically anyway',
      'The inserted row is lost when the connection closes',
      'SQLite throws a SyntaxError',
    ],
    correctIndex: 1,
    explanation:
      'SQLite wraps writes in a transaction. Without `conn.commit()`, pending `INSERT`, `UPDATE`, or `DELETE` changes are rolled back.',
  },
  starterCode: `import sqlite3
from flask import Flask, request, redirect, url_for

app = Flask(__name__)
DB_PATH = "u3_2_board.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("""
        CREATE TABLE IF NOT EXISTS notices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            category TEXT DEFAULT 'General'
        )
    """)
    return conn

@app.route("/")
def home():
    conn = get_db()
    # TODO 1: Fetch all notices ordered newest first (ORDER BY id DESC)
    rows = []
    conn.close()
    items = "".join(f"<li><strong>[{r['category']}]</strong> {r['title']}</li>" for r in rows)
    return (
        f"<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        f"<h1>CampusBoard (SQLite)</h1>"
        f"<form method='POST' action='/add' style='margin-bottom:14px;'>"
        f"<input name='title' placeholder='Notice title' required style='padding:6px;margin-right:6px;'>"
        f"<input name='category' value='General' style='padding:6px;width:100px;margin-right:6px;'>"
        f"<button type='submit' style='padding:6px 12px;'>Add</button></form>"
        f"<ul>{items or '<li>No notices yet.</li>'}</ul></main>"
    )

@app.route("/add", methods=["POST"])
def add_notice():
    title = request.form.get("title", "").strip()
    category = request.form.get("category", "General").strip() or "General"
    if title:
        conn = get_db()
        # TODO 2: Insert (title, category) using ? placeholders and call conn.commit()
        conn.close()
    return redirect(url_for("home"))
`,
  solutionCode: `import sqlite3
from flask import Flask, request, redirect, url_for

app = Flask(__name__)
DB_PATH = "u3_2_board.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("""
        CREATE TABLE IF NOT EXISTS notices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            category TEXT DEFAULT 'General'
        )
    """)
    return conn

@app.route("/")
def home():
    conn = get_db()
    rows = conn.execute("SELECT id, title, category FROM notices ORDER BY id DESC").fetchall()
    conn.close()
    items = "".join(f"<li><strong>[{r['category']}]</strong> {r['title']}</li>" for r in rows)
    return (
        f"<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        f"<h1>CampusBoard (SQLite)</h1>"
        f"<form method='POST' action='/add' style='margin-bottom:14px;'>"
        f"<input name='title' placeholder='Notice title' required style='padding:6px;margin-right:6px;'>"
        f"<input name='category' value='General' style='padding:6px;width:100px;margin-right:6px;'>"
        f"<button type='submit' style='padding:6px 12px;'>Add</button></form>"
        f"<ul>{items or '<li>No notices yet.</li>'}</ul></main>"
    )

@app.route("/add", methods=["POST"])
def add_notice():
    title = request.form.get("title", "").strip()
    category = request.form.get("category", "General").strip() or "General"
    if title:
        conn = get_db()
        conn.execute("INSERT INTO notices (title, category) VALUES (?, ?)", (title, category))
        conn.commit()
        conn.close()
    return redirect(url_for("home"))
`,
  checkPreviews: [
    { id: 'create-read', label: 'POST /add inserts row and GET / displays it' },
    { id: 'newest-first', label: 'Lists newest notice first (ORDER BY id DESC)' },
    { id: 'quotes-safe', label: 'Handles apostrophes safely (parameterised ? query)' },
  ],
  checkScript: `
def run_checks(client):
    import os
    # Reset DB cleanly for deterministic test
    conn = client.application.view_functions["home"].__globals__.get("get_db")()
    conn.execute("DELETE FROM notices")
    conn.commit()
    conn.close()

    client.post("/add", data={"title": "First Notice", "category": "Exam"})
    client.post("/add", data={"title": "Dean's Update", "category": "General"})
    res = client.get("/")
    html = res.get_data(as_text=True)

    has_both = "First Notice" in html and "Dean's Update" in html
    newest_first = html.find("Dean's Update") != -1 and html.find("First Notice") != -1 and html.find("Dean's Update") < html.find("First Notice")
    return [
        {
            "id": "create-read",
            "label": "POST /add inserts row and GET / displays it",
            "passed": res.status_code == 200 and "First Notice" in html,
            "detail": "Ensure INSERT ... VALUES (?, ?), conn.commit(), and SELECT are implemented.",
        },
        {
            "id": "newest-first",
            "label": "Lists newest notice first (ORDER BY id DESC)",
            "passed": newest_first,
            "detail": "Add ORDER BY id DESC to your SELECT query.",
        },
        {
            "id": "quotes-safe",
            "label": "Handles apostrophes safely (parameterised ? query)",
            "passed": has_both and "Dean's Update" in html,
            "detail": "Use ? placeholders so titles like \"Dean's Update\" never break SQL.",
        },
    ]
`,
  hints: [
    'In `home()`, fetch rows with `rows = conn.execute("SELECT id, title, category FROM notices ORDER BY id DESC").fetchall()`.',
    'In `add_notice()`, execute `conn.execute("INSERT INTO notices (title, category) VALUES (?, ?)", (title, category))`.',
    'Do not forget `conn.commit()` right after `INSERT` before closing the connection!',
  ],
  examNote: {
    definition:
      '**CRUD** stands for **Create** (`INSERT`), **Read** (`SELECT`), **Update** (`UPDATE`), and **Delete** (`DELETE`) — the four basic operations on persistent data.',
    likelyQuestion:
      'Write a parameterised SQLite `INSERT` query in Python and explain why `commit()` is required.',
    modelAnswer:
      '`conn.execute("INSERT INTO notices (title) VALUES (?)", (title,))` followed by `conn.commit()`. `commit()` persists the transaction to disk; `?` placeholders prevent SQL injection and quote errors.',
  },
};
