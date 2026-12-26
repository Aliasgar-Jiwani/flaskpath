import type { TicketContent } from '../../../types/curriculum';

export const u2_8: TicketContent = {
  id: 'u2-8',
  unitId: 'u2',
  order: 8,
  title: 'Sessions and cookies',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/',
  request:
    'Students want CampusBoard to remember which department filter they picked across page reloads. Use Flask `session` to save their chosen department (`All`, `BCA-AI`, or `CSE`) and `/clear` to reset it.',
  learn: {
    summary: [
      'HTTP is **stateless** — every request is independent. Flask’s `session` dictionary stores small per-user values in a **cryptographically signed cookie** using `app.secret_key`.',
      'Users can read a signed cookie, so never store passwords in `session`, but they cannot tamper with it without the secret key. Clear it anytime with `session.pop("dept", None)`.',
    ],
    exampleLabel: 'Example: reading and writing Flask session',
    exampleCode: `app.secret_key = "dev-secret-key"

@app.route("/set/<name>")
def set_name(name):
    session["user"] = name
    return redirect("/")`,
    flow: {
      includeDatabase: false,
      captions: [
        '1. Student clicks `/dept/BCA-AI`.',
        '2. Flask stores `session["dept"] = "BCA-AI"` and signs it with `secret_key`.',
        '3. Browser saves the `Set-Cookie: session=...` header automatically.',
        '4. On the next GET `/`, the browser sends that cookie back to Flask.',
        '5. Flask verifies the signature and shows only BCA-AI notices!',
      ],
    },
  },
  predict: {
    question: 'What happens if you write `session["dept"] = "BCA-AI"` in Flask without setting `app.secret_key`?',
    options: [
      'It works normally without encryption',
      'Flask raises a RuntimeError because the session cookie cannot be signed',
      'Flask automatically switches to SQLite',
    ],
    correctIndex: 1,
    explanation:
      'Flask refuses to use `session` without `app.secret_key` and raises a `RuntimeError`, because it needs the key to sign cookies against tampering.',
  },
  starterCode: `from flask import Flask, session, redirect, url_for

app = Flask(__name__)
# TODO 1: Set app.secret_key to any non-empty string (e.g. "campus-dev-key")

NOTICES = [
    {"title": "All-college Holiday Monday", "dept": "All"},
    {"title": "BCA-AI Neural Net Workshop", "dept": "BCA-AI"},
    {"title": "CSE Systems Lab Maintenance", "dept": "CSE"},
]

@app.route("/")
def home():
    active = session.get("dept", "All")
    items = [n for n in NOTICES if active == "All" or n["dept"] in ("All", active)]
    rows = "".join(f"<li><strong>[{n['dept']}]</strong> {n['title']}</li>" for n in items)
    return (
        f"<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        f"<h1>CampusBoard</h1>"
        f"<p>Filter: <strong>{active}</strong> · "
        f"<a href='/dept/BCA-AI'>BCA-AI</a> | <a href='/dept/CSE'>CSE</a> | <a href='/clear'>All</a></p>"
        f"<ul>{rows}</ul></main>"
    )

@app.route("/dept/<name>")
def set_dept(name):
    # TODO 2: Save name into session["dept"] and redirect to home
    return redirect(url_for("home"))

@app.route("/clear")
def clear_dept():
    # TODO 3: Remove "dept" from session and redirect to home
    return redirect(url_for("home"))
`,
  solutionCode: `from flask import Flask, session, redirect, url_for

app = Flask(__name__)
app.secret_key = "campus-dev-key"

NOTICES = [
    {"title": "All-college Holiday Monday", "dept": "All"},
    {"title": "BCA-AI Neural Net Workshop", "dept": "BCA-AI"},
    {"title": "CSE Systems Lab Maintenance", "dept": "CSE"},
]

@app.route("/")
def home():
    active = session.get("dept", "All")
    items = [n for n in NOTICES if active == "All" or n["dept"] in ("All", active)]
    rows = "".join(f"<li><strong>[{n['dept']}]</strong> {n['title']}</li>" for n in items)
    return (
        f"<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        f"<h1>CampusBoard</h1>"
        f"<p>Filter: <strong>{active}</strong> · "
        f"<a href='/dept/BCA-AI'>BCA-AI</a> | <a href='/dept/CSE'>CSE</a> | <a href='/clear'>All</a></p>"
        f"<ul>{rows}</ul></main>"
    )

@app.route("/dept/<name>")
def set_dept(name):
    session["dept"] = name
    return redirect(url_for("home"))

@app.route("/clear")
def clear_dept():
    session.pop("dept", None)
    return redirect(url_for("home"))
`,
  checkPreviews: [
    { id: 'secret', label: 'app.secret_key is configured' },
    { id: 'persists', label: 'Visiting /dept/BCA-AI persists filter on / and hides CSE' },
    { id: 'clears', label: 'Visiting /clear resets filter back to All' },
  ],
  checkScript: `
def run_checks(client):
    from flask import session as _s
    r1 = client.get("/dept/BCA-AI", follow_redirects=True)
    b1 = r1.get_data(as_text=True)
    persists = (
        r1.status_code == 200
        and "Filter: <strong>BCA-AI</strong>" in b1
        and "Neural Net Workshop" in b1
        and "CSE Systems Lab" not in b1
    )

    r2 = client.get("/clear", follow_redirects=True)
    b2 = r2.get_data(as_text=True)
    cleared = r2.status_code == 200 and "Filter: <strong>All</strong>" in b2 and "CSE Systems Lab" in b2

    has_secret = bool(client.application.secret_key)
    return [
        {
            "id": "secret",
            "label": "app.secret_key is configured",
            "passed": has_secret,
            "detail": "Set app.secret_key = 'campus-dev-key'.",
        },
        {
            "id": "persists",
            "label": "Visiting /dept/BCA-AI persists filter on / and hides CSE",
            "passed": has_secret and persists,
            "detail": "Save session['dept'] = name inside set_dept().",
        },
        {
            "id": "clears",
            "label": "Visiting /clear resets filter back to All",
            "passed": has_secret and cleared,
            "detail": "Use session.pop('dept', None) inside clear_dept().",
        },
    ]
`,
  hints: [
    'Set `app.secret_key = "campus-dev-key"` right below `app = Flask(__name__)`.',
    'Inside `set_dept(name)`, add `session["dept"] = name` before redirecting.',
    'Inside `clear_dept()`, add `session.pop("dept", None)` so clearing works even if no department was selected yet.',
  ],
  examNote: {
    definition:
      'A **cookie** is a small key-value stored by the browser. A **Flask session** stores user data in a cookie **signed** with `secret_key` so users cannot modify its contents.',
    likelyQuestion:
      'What is the difference between a plain cookie and a Flask session cookie?',
    modelAnswer:
      'Plain cookies can be freely edited by the client. Flask session cookies are cryptographically signed with `app.secret_key` so tampering invalidates them (though they are base64-encoded, not hidden from reading).',
  },
};
