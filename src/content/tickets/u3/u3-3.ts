import type { TicketContent } from '../../../types/curriculum';

export const u3_3: TicketContent = {
  id: 'u3-3',
  unitId: 'u3',
  order: 3,
  title: 'Edit and delete notices (Update, Delete)',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  isBugClinic: true,
  defaultPath: '/',
  request:
    'Bug Clinic! The **Delete** route forgets the `WHERE id = ?` clause (wiping EVERY notice at once!), and **Edit** does not update the row. Fix both routes safely.',
  learn: {
    summary: [
      'The most dangerous SQL bug in history is running `DELETE FROM notices` or `UPDATE notices SET title = ?` **without a `WHERE` clause** — it modifies every row in the table!',
      'Always target a single row with `WHERE id = ?` and commit immediately after the query.',
    ],
    exampleLabel: 'Example: safe UPDATE and DELETE with WHERE id = ?',
    exampleCode: `conn.execute("UPDATE notices SET title = ? WHERE id = ?", (new_title, notice_id))
conn.execute("DELETE FROM notices WHERE id = ?", (notice_id,))
conn.commit()`,
    flow: {
      includeDatabase: true,
      captions: [
        '1. Admin clicks Delete on notice #2.',
        '2. Browser sends POST `/delete/2`.',
        '3. Route extracts `notice_id = 2`.',
        '4. SQLite runs `DELETE FROM notices WHERE id = ?` with `(2,)`.',
        '5. Redirect reloads `/` and notice #1 remains untouched.',
        '6. Browser displays only the remaining notices.',
      ],
    },
  },
  predict: {
    question: 'What happens if you run `DELETE FROM notices` with no `WHERE` clause?',
    options: [
      'SQLite deletes only the first row',
      'SQLite deletes EVERY row in the table',
      'SQLite refuses to run it',
    ],
    correctIndex: 1,
    explanation:
      'SQLite obeys literally — without `WHERE`, `DELETE FROM notices` wipes the entire table immediately!',
  },
  starterCode: `import sqlite3
from flask import Flask, request, redirect, url_for

app = Flask(__name__)
DB_PATH = "u3_3_board.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("CREATE TABLE IF NOT EXISTS notices (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL)")
    if conn.execute("SELECT COUNT(*) FROM notices").fetchone()[0] == 0:
        conn.executemany("INSERT INTO notices (title) VALUES (?)", [("Exam Schedule",), ("Lab Hours",)])
        conn.commit()
    return conn

@app.route("/")
def home():
    conn = get_db()
    rows = conn.execute("SELECT id, title FROM notices ORDER BY id").fetchall()
    conn.close()
    items = "".join(
        f"<li>#{r['id']} {r['title']} "
        f"<form style='display:inline' method='POST' action='/delete/{r['id']}'><button>Delete</button></form></li>"
        for r in rows
    )
    return f"<h1>CampusBoard CRUD</h1><ul>{items or '<li>Empty!</li>'}</ul>"

@app.route("/edit/<int:notice_id>", methods=["POST"])
def edit_notice(notice_id):
    title = request.form.get("title", "").strip()
    if title:
        conn = get_db()
        # BUG 1: Missing WHERE id = ? and missing commit!
        conn.execute("UPDATE notices SET title = ?", (title,))
        conn.close()
    return redirect(url_for("home"))

@app.route("/delete/<int:notice_id>", methods=["POST"])
def delete_notice(notice_id):
    conn = get_db()
    # BUG 2: Missing WHERE id = ? wipes ALL notices!
    conn.execute("DELETE FROM notices")
    conn.commit()
    conn.close()
    return redirect(url_for("home"))
`,
  solutionCode: `import sqlite3
from flask import Flask, request, redirect, url_for

app = Flask(__name__)
DB_PATH = "u3_3_board.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("CREATE TABLE IF NOT EXISTS notices (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL)")
    if conn.execute("SELECT COUNT(*) FROM notices").fetchone()[0] == 0:
        conn.executemany("INSERT INTO notices (title) VALUES (?)", [("Exam Schedule",), ("Lab Hours",)])
        conn.commit()
    return conn

@app.route("/")
def home():
    conn = get_db()
    rows = conn.execute("SELECT id, title FROM notices ORDER BY id").fetchall()
    conn.close()
    items = "".join(
        f"<li>#{r['id']} {r['title']} "
        f"<form style='display:inline' method='POST' action='/delete/{r['id']}'><button>Delete</button></form></li>"
        for r in rows
    )
    return f"<h1>CampusBoard CRUD</h1><ul>{items or '<li>Empty!</li>'}</ul>"

@app.route("/edit/<int:notice_id>", methods=["POST"])
def edit_notice(notice_id):
    title = request.form.get("title", "").strip()
    if title:
        conn = get_db()
        conn.execute("UPDATE notices SET title = ? WHERE id = ?", (title, notice_id))
        conn.commit()
        conn.close()
    return redirect(url_for("home"))

@app.route("/delete/<int:notice_id>", methods=["POST"])
def delete_notice(notice_id):
    conn = get_db()
    conn.execute("DELETE FROM notices WHERE id = ?", (notice_id,))
    conn.commit()
    conn.close()
    return redirect(url_for("home"))
`,
  checkPreviews: [
    { id: 'edit-one', label: 'POST /edit/1 updates only notice #1 and commits' },
    { id: 'delete-one', label: 'POST /delete/2 removes notice #2 without deleting #1' },
  ],
  checkScript: `
def run_checks(client):
    get_db = client.application.view_functions["home"].__globals__["get_db"]
    conn = get_db()
    conn.execute("DELETE FROM notices")
    conn.execute("INSERT INTO notices (id, title) VALUES (1, 'Exam Schedule')")
    conn.execute("INSERT INTO notices (id, title) VALUES (2, 'Lab Hours')")
    conn.commit()
    conn.close()

    client.post("/edit/1", data={"title": "Updated Exam"})
    c = get_db()
    rows_after_edit = {r["id"]: r["title"] for r in c.execute("SELECT id, title FROM notices").fetchall()}
    c.close()
    edit_ok = rows_after_edit.get(1) == "Updated Exam" and rows_after_edit.get(2) == "Lab Hours"

    client.post("/delete/2")
    c2 = get_db()
    rows_after_del = {r["id"]: r["title"] for r in c2.execute("SELECT id, title FROM notices").fetchall()}
    c2.close()
    del_ok = 2 not in rows_after_del and 1 in rows_after_del

    return [
        {
            "id": "edit-one",
            "label": "POST /edit/1 updates only notice #1 and commits",
            "passed": edit_ok,
            "detail": f"Rows after editing #1: {rows_after_edit}. Add WHERE id = ? and conn.commit().",
        },
        {
            "id": "delete-one",
            "label": "POST /delete/2 removes notice #2 without deleting #1",
            "passed": del_ok,
            "detail": f"Rows after deleting #2: {rows_after_del}. Add WHERE id = ? with (notice_id,).",
        },
    ]
`,
  hints: [
    'In `edit_notice`, add `WHERE id = ?` and pass `(title, notice_id)` — plus call `conn.commit()`.',
    'In `delete_notice`, change `"DELETE FROM notices"` to `"DELETE FROM notices WHERE id = ?"` with `(notice_id,)` (note the trailing comma for a 1-item tuple!).',
    'Test both by running and checking that notice #1 survives when #2 is deleted.',
  ],
  examNote: {
    definition:
      'SQL **UPDATE** modifies existing rows and **DELETE** removes rows. Both should almost always include a `WHERE` clause targeting specific primary keys.',
    likelyQuestion:
      'Why is there a comma inside `(notice_id,)` in `conn.execute("DELETE FROM notices WHERE id = ?", (notice_id,))`?',
    modelAnswer:
      'Python requires a trailing comma to create a single-element tuple. Without it, `(notice_id)` is just an integer and `sqlite3` raises `TypeError` or `ProgrammingError`.',
  },
};
