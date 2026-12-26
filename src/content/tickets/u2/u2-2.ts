import type { TicketContent } from '../../../types/curriculum';

export const u2_2: TicketContent = {
  id: 'u2-2',
  unitId: 'u2',
  order: 2,
  title: 'Dynamic URL',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/notice/1',
  request:
    'Right now every notice would need its own copy-pasted route. Add a dynamic route `/notice/<int:notice_id>` that looks up a notice by ID and returns 404 when the ID does not exist.',
  learn: {
    summary: [
      'A **dynamic URL** puts a variable inside angle brackets, such as `/notice/<int:notice_id>`. Flask converts `notice_id` to a Python `int` and passes it to your function as a parameter.',
      'Adding a converter like `int:` rejects non-number URLs (such as `/notice/abc`) with a **404**. If an ID is missing from your dictionary, return a tuple `("Notice not found", 404)` so the browser gets the right status code.',
    ],
    exampleLabel: 'Example: dynamic segment with int converter',
    exampleCode: `@app.route("/student/<int:roll>")
def student(roll):
    return f"Student roll number: {roll}"`,
    flow: {
      includeDatabase: false,
      captions: [
        '1. Browser requests `/notice/2`.',
        '2. Flask matches `/notice/<int:notice_id>` and extracts `notice_id = 2`.',
        '3. Flask calls `show_notice(notice_id=2)` and checks `NOTICES`.',
        '4. The function returns the matching notice HTML (or a 404 tuple if missing).',
        '5. Browser displays notice #2 with status 200 OK.',
      ],
    },
  },
  predict: {
    question: 'With `@app.route("/notice/<int:notice_id>")`, what happens when someone visits `/notice/hello`?',
    options: [
      'Flask passes `"hello"` into the function',
      'Flask returns 404 Not Found automatically',
      'Flask converts `"hello"` to `0`',
    ],
    correctIndex: 1,
    explanation:
      'The `int:` converter only accepts whole numbers. Because `"hello"` is not an integer, the rule does not match and Flask returns **404 Not Found**.',
  },
  starterCode: `from flask import Flask

app = Flask(__name__)

NOTICES = {
    1: "Exam timetable published for BCA-AI Sem II.",
    2: "Python Web Dev lab closes at 5:00 PM today.",
    3: "Hackathon team registration closes Friday.",
}

@app.route("/")
def home():
    links = "".join(f"<li><a href='/notice/{nid}'>Notice {nid}</a></li>" for nid in NOTICES)
    return f"<h1>CampusBoard</h1><ul>{links}</ul>"

# TODO: Add @app.route("/notice/<int:notice_id>")
# - If notice_id is in NOTICES, return HTML containing that notice text.
# - Otherwise, return ("Notice not found", 404).
`,
  solutionCode: `from flask import Flask

app = Flask(__name__)

NOTICES = {
    1: "Exam timetable published for BCA-AI Sem II.",
    2: "Python Web Dev lab closes at 5:00 PM today.",
    3: "Hackathon team registration closes Friday.",
}

@app.route("/")
def home():
    links = "".join(f"<li><a href='/notice/{nid}'>Notice {nid}</a></li>" for nid in NOTICES)
    return f"<h1>CampusBoard</h1><ul>{links}</ul>"

@app.route("/notice/<int:notice_id>")
def show_notice(notice_id):
    text = NOTICES.get(notice_id)
    if text is None:
        return ("<h1>Notice not found</h1><a href='/'>Back home</a>", 404)
    return (
        f"<main style='font-family: system-ui, sans-serif; padding: 16px;'>"
        f"<h1>Notice #{notice_id}</h1>"
        f"<p>{text}</p>"
        f"<p><a href='/'>All notices</a></p>"
        f"</main>"
    )
`,
  checkPreviews: [
    { id: 'n1', label: 'GET /notice/1 returns 200 with Exam timetable' },
    { id: 'n2', label: 'GET /notice/2 returns 200 with lab closing notice' },
    { id: 'n99', label: 'GET /notice/99 returns 404 Not Found' },
    { id: 'nabc', label: 'GET /notice/abc returns 404 (int converter used)' },
  ],
  checkScript: `
def run_checks(client):
    r1 = client.get("/notice/1")
    b1 = r1.get_data(as_text=True).lower()
    r2 = client.get("/notice/2")
    b2 = r2.get_data(as_text=True).lower()
    r99 = client.get("/notice/99")
    rabc = client.get("/notice/abc")
    return [
        {
            "id": "n1",
            "label": "GET /notice/1 returns 200 with Exam timetable",
            "passed": r1.status_code == 200 and "exam timetable" in b1,
            "detail": f"Status {r1.status_code}. Expected 'Exam timetable' text for notice 1.",
        },
        {
            "id": "n2",
            "label": "GET /notice/2 returns 200 with lab closing notice",
            "passed": r2.status_code == 200 and "5:00 pm" in b2,
            "detail": f"Status {r2.status_code}. Expected notice 2 text from NOTICES.",
        },
        {
            "id": "n99",
            "label": "GET /notice/99 returns 404 Not Found",
            "passed": r99.status_code == 404,
            "detail": f"Got status {r99.status_code}. Return (..., 404) when the ID is missing.",
        },
        {
            "id": "nabc",
            "label": "GET /notice/abc returns 404 (int converter used)",
            "passed": rabc.status_code == 404,
            "detail": f"Got status {rabc.status_code}. Use <int:notice_id> so non-numbers return 404.",
        },
    ]
`,
  hints: [
    'Use `@app.route("/notice/<int:notice_id>")` and match the parameter name in `def show_notice(notice_id):`.',
    'Look up the notice safely with `NOTICES.get(notice_id)` instead of `NOTICES[notice_id]` so missing IDs do not crash with a `KeyError` (500).',
    'If `text is None`, `return ("Notice not found", 404)`. Otherwise return an HTML string containing `text`.',
  ],
  examNote: {
    definition:
      'A **dynamic URL rule** captures part of the request path as a function argument using `<converter:name>` (common converters: `string`, `int`, `float`, `path`, `uuid`).',
    likelyQuestion:
      'Explain URL variable converters in Flask with an example showing what happens when an invalid value is sent.',
    modelAnswer:
      'Converters validate and cast URL segments before calling the view function. For example, `@app.route("/notice/<int:id>")` passes `id` as an integer and returns 404 for `/notice/xyz`.',
  },
};
