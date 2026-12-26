import type { TicketContent } from '../../../types/curriculum';

export const u4_8: TicketContent = {
  id: 'u4-8',
  unitId: 'u4',
  order: 8,
  title: 'Demo day: adapt & peer-test your app',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/',
  request:
    'Final ticket! Adapt CampusBoard into **your own campus idea** (e.g., Lost & Found, Club Events, Study Group Board, or Canteen Specials). Expose both a home HTML page `/` and a `/api/items` JSON route, then ask a classmate to test both!',
  learn: {
    summary: [
      'A strong demo-day web app combines everything you learned across Units I–IV: **clean HTML**, **dynamic routes**, **safe escaping**, **working links**, and a **JSON API endpoint**.',
      'Before presenting, run a quick **peer test** with a classmate on a 360px phone: check unreadable contrast, broken links, missing validation, and XSS safety.',
    ],
    exampleLabel: 'Example: peer-test checklist for demo day',
    exampleCode: `# 1. Does "/" load cleanly at 360px with your app title?
# 2. Does "/api/items" return valid JSON with at least 2 items?
# 3. Does an unknown URL return HTTP 404 (not 500)?
# 4. Are user strings escaped with markupsafe.escape?`,
  },
  predict: {
    question: 'Which habit makes a classmate’s demo-day peer test most useful?',
    options: [
      'Only clicking the happy path on your own laptop',
      'Testing on a phone with empty inputs, weird symbols, and unknown URLs',
      'Leaving debug=True enabled for the audience',
    ],
    correctIndex: 1,
    explanation:
      'Real users tap on small phones, make typos, submit blank forms, and visit broken URLs — peer testing catches those before your viva!',
  },
  starterCode: `from flask import Flask, jsonify
from markupsafe import escape

app = Flask(__name__)

# TODO 1: Customise APP_NAME and ITEMS for your own campus idea
# (e.g., "Campus Lost & Found", "AI Club Events", "Hostel Mess Board")
APP_NAME = "CampusBoard"
ITEMS = [
    {"id": 1, "title": "Replace with your first item"},
]

@app.route("/")
def home():
    # TODO 2: Return HTML showing escape(APP_NAME), at least 2 escaped items,
    # and a link to /api/items
    return "<h1>TODO: Build your custom demo day home page</h1>"

# TODO 3: Add @app.route("/api/items") returning jsonify(ITEMS)
`,
  solutionCode: `from flask import Flask, jsonify
from markupsafe import escape

app = Flask(__name__)

APP_NAME = "Campus Lost & Found"
ITEMS = [
    {"id": 1, "title": "Blue water bottle found in Lab 3"},
    {"id": 2, "title": "Casio calculator left near Auditorium"},
    {"id": 3, "title": "Python textbook found in Library"},
]

@app.route("/")
def home():
    rows = "".join(f"<li>#{i['id']} — {escape(i['title'])}</li>" for i in ITEMS)
    return (
        f"<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        f"<h1>{escape(APP_NAME)}</h1>"
        f"<p>Adapted from CampusBoard for Demo Day.</p>"
        f"<ul>{rows}</ul>"
        f"<p><a href='/api/items'>View JSON API (/api/items)</a></p>"
        f"</main>"
    )

@app.route("/api/items")
def api_items():
    return jsonify(ITEMS)
`,
  checkPreviews: [
    { id: 'custom-name', label: 'APP_NAME is customised (not default "CampusBoard")' },
    { id: 'two-items', label: 'ITEMS has at least 2 real entries' },
    { id: 'home-ok', label: 'GET / renders APP_NAME and links to /api/items' },
    { id: 'api-ok', label: 'GET /api/items returns JSON list with all items' },
    { id: '404-ok', label: 'Unknown URL returns 404 (not 500)' },
  ],
  checkScript: `
def run_checks(client):
    gl = client.application.view_functions["home"].__globals__
    app_name = str(gl.get("APP_NAME", "")).strip()
    items = gl.get("ITEMS", [])

    r_home = client.get("/")
    b_home = r_home.get_data(as_text=True)
    r_api = client.get("/api/items")
    api_data = r_api.get_json(silent=True)
    r_404 = client.get("/definitely-missing")

    return [
        {
            "id": "custom-name",
            "label": 'APP_NAME is customised (not default "CampusBoard")',
            "passed": len(app_name) >= 3 and app_name.lower() != "campusboard",
            "detail": f"Current APP_NAME: {app_name!r}. Rename it to your own campus app idea.",
        },
        {
            "id": "two-items",
            "label": "ITEMS has at least 2 real entries",
            "passed": isinstance(items, list) and len(items) >= 2,
            "detail": f"Found {len(items)} item(s). Add at least 2.",
        },
        {
            "id": "home-ok",
            "label": "GET / renders APP_NAME and links to /api/items",
            "passed": r_home.status_code == 200 and app_name in b_home and "/api/items" in b_home,
            "detail": "Show escape(APP_NAME) and include <a href='/api/items'>...</a>.",
        },
        {
            "id": "api-ok",
            "label": "GET /api/items returns JSON list with all items",
            "passed": r_api.status_code == 200 and r_api.is_json and isinstance(api_data, list) and len(api_data) >= 2,
            "detail": f"Status {r_api.status_code}, is_json={r_api.is_json}.",
        },
        {
            "id": "404-ok",
            "label": "Unknown URL returns 404 (not 500)",
            "passed": r_404.status_code == 404,
            "detail": f"Got status {r_404.status_code}.",
        },
    ]
`,
  hints: [
    'Pick a new `APP_NAME` (for example `"Campus Lost & Found"` or `"AI Club Events"`) and add 2–3 entries to `ITEMS`.',
    'In `home()`, loop over `ITEMS` with `escape(i["title"])` and add `<a href="/api/items">View JSON API</a>`.',
    'Add `@app.route("/api/items")` returning `jsonify(ITEMS)`.',
  ],
  examNote: {
    definition:
      'A **demo-ready web app** combines responsive UI, backend routing, persistence, input escaping/validation, a JSON API, and peer-tested error handling.',
    likelyQuestion:
      'In a viva, how would you defend the architecture and security choices of your Flask project?',
    modelAnswer:
      'Explain the request lifecycle (Browser → Route → DB → Template), why parameterised SQL and Jinja escaping stop SQLi/XSS, how passwords are hashed with PBKDF2, and why production uses Gunicorn with `DEBUG=False`.',
  },
};
