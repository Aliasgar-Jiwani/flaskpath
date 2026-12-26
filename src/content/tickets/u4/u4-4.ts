import type { TicketContent } from '../../../types/curriculum';

export const u4_4: TicketContent = {
  id: 'u4-4',
  unitId: 'u4',
  order: 4,
  title: 'Debug a broken app',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  isBugClinic: true,
  defaultPath: '/',
  request:
    'Bug Clinic! Three real-world bugs slipped into CampusBoard before demo day: a missing `return`, a typo in a route variable name, and a missing `int:` / 404 guard. Hunt down and fix all three!',
  learn: {
    summary: [
      'Debugging works best in order: read the **traceback line number**, check the **HTTP status code**, and inspect **variable names** carefully.',
      'Common Flask crashers: returning `None` (forgot `return`), parameter name mismatch between `@app.route("/x/<id>")` and `def f(item_id)`, and indexing a missing dict key with `[key]` instead of `.get(key)`.',
    ],
    exampleLabel: 'Example: matching route param and safe dict lookup',
    exampleCode: `@app.route("/notice/<int:notice_id>")
def detail(notice_id):
    item = NOTICES.get(notice_id)
    if item is None:
        return ("Not found", 404)
    return f"<p>{item}</p>"`,
  },
  predict: {
    question: 'What happens in Flask if a view function finishes without a `return` statement (returning `None`)?',
    options: [
      'Flask sends an empty 200 OK page',
      'Flask raises a TypeError because a view function did not return a valid response',
      'Flask redirects automatically to /',
    ],
    correctIndex: 1,
    explanation:
      'Every Flask view must return a valid response (string, dict, Response, or tuple). Returning `None` crashes with `TypeError` (500).',
  },
  starterCode: `from flask import Flask

app = Flask(__name__)

NOTICES = {
    1: "Exam Timetable Out",
    2: "Python Project Demo Day",
}

# BUG 1: This function builds html but forgets to return it!
@app.route("/")
def home():
    html = "<h1>CampusBoard</h1><p><a href='/notice/1'>Notice 1</a> · <a href='/notice/2'>Notice 2</a></p>"

# BUG 2: Route parameter name ("nid") does not match function argument ("notice_id")!
# BUG 3: NOTICES[notice_id] crashes with KeyError on /notice/99 instead of returning 404!
@app.route("/notice/<int:nid>")
def detail(notice_id):
    return f"<h1>Notice #{notice_id}</h1><p>{NOTICES[notice_id]}</p>"
`,
  solutionCode: `from flask import Flask

app = Flask(__name__)

NOTICES = {
    1: "Exam Timetable Out",
    2: "Python Project Demo Day",
}

@app.route("/")
def home():
    html = "<h1>CampusBoard</h1><p><a href='/notice/1'>Notice 1</a> · <a href='/notice/2'>Notice 2</a></p>"
    return html

@app.route("/notice/<int:notice_id>")
def detail(notice_id):
    text = NOTICES.get(notice_id)
    if text is None:
        return ("<h1>Notice not found</h1>", 404)
    return f"<h1>Notice #{notice_id}</h1><p>{text}</p>"
`,
  checkPreviews: [
    { id: 'bug1', label: 'Bug 1 fixed: GET / returns 200 with CampusBoard' },
    { id: 'bug2', label: 'Bug 2 fixed: GET /notice/2 returns Project Demo Day' },
    { id: 'bug3', label: 'Bug 3 fixed: GET /notice/99 returns 404 (not 500)' },
  ],
  checkScript: `
def run_checks(client):
    client.application.config["PROPAGATE_EXCEPTIONS"] = False
    r_home = client.get("/")
    r_n2 = client.get("/notice/2")
    r_n99 = client.get("/notice/99")

    return [
        {
            "id": "bug1",
            "label": "Bug 1 fixed: GET / returns 200 with CampusBoard",
            "passed": r_home.status_code == 200 and "campusboard" in r_home.get_data(as_text=True).lower(),
            "detail": f"Got status {r_home.status_code}. Add 'return html' in home().",
        },
        {
            "id": "bug2",
            "label": "Bug 2 fixed: GET /notice/2 returns Project Demo Day",
            "passed": r_n2.status_code == 200 and "demo day" in r_n2.get_data(as_text=True).lower(),
            "detail": f"Got status {r_n2.status_code}. Match <int:notice_id> with def detail(notice_id).",
        },
        {
            "id": "bug3",
            "label": "Bug 3 fixed: GET /notice/99 returns 404 (not 500)",
            "passed": r_n99.status_code == 404,
            "detail": f"Got status {r_n99.status_code}. Use NOTICES.get(notice_id) and return 404 if None.",
        },
    ]
`,
  hints: [
    'Bug 1: add `return html` at the end of `home()`.',
    'Bug 2: rename `<int:nid>` to `<int:notice_id>` so it matches `def detail(notice_id):`.',
    'Bug 3: replace `NOTICES[notice_id]` with `text = NOTICES.get(notice_id)` and return `("Notice not found", 404)` when `text is None`.',
  ],
  examNote: {
    definition:
      '**Debugging** is the systematic process of reproducing an error, reading the traceback/status code, isolating the root cause, and verifying the fix with tests.',
    likelyQuestion:
      'List three common Flask errors and how you diagnose each.',
    modelAnswer:
      '`TypeError: did not return a valid response` → missing `return`; `TypeError: got an unexpected keyword argument` → route param name mismatch; `KeyError` / `500` → unchecked dict/form lookup (use `.get()`).',
  },
};
