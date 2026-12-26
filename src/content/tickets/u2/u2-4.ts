import type { TicketContent } from '../../../types/curriculum';

export const u2_4: TicketContent = {
  id: 'u2-4',
  unitId: 'u2',
  order: 4,
  title: 'Static files',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/',
  request:
    'The notice board looks plain without styling. Link the CSS file stored at `static/style.css` properly using Flask’s `url_for("static", filename="style.css")`.',
  learn: {
    summary: [
      'CSS, images, and browser JavaScript live in the `static/` folder. Never hard-code fragile relative paths like `style.css`; use `url_for("static", filename="style.css")` inside Jinja.',
      'Flask automatically registers a `/static/<path:filename>` route, so `url_for("static", filename="style.css")` outputs `/static/style.css` even if your app moves to a subfolder.',
    ],
    exampleLabel: 'Example: linking CSS in a template with url_for',
    exampleCode: `<link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">`,
    flow: {
      includeDatabase: false,
      captions: [
        '1. Browser requests `/` and receives HTML.',
        '2. HTML includes `<link rel="stylesheet" href="/static/style.css">`.',
        '3. Browser sends a second GET request for `/static/style.css`.',
        '4. Flask serves the file directly from the `static/` folder.',
        '5. Browser applies the notice-board card styles!',
      ],
    },
  },
  predict: {
    question: 'What URL does `url_for("static", filename="style.css")` generate?',
    options: ['/templates/style.css', '/static/style.css', '/css/style.css'],
    correctIndex: 1,
    explanation:
      'Flask’s built-in `static` endpoint always maps `filename` inside the `static/` folder to `/static/<filename>`.',
  },
  extraFiles: {
    'static/style.css': `body { font-family: system-ui, sans-serif; background: #f6f3ec; color: #1e2421; padding: 16px; margin: 0; }
h1 { color: #b43418; margin-top: 0; }
.card { background: #ffffff; border: 1px solid #d6cfc0; border-left: 4px solid #b43418; border-radius: 8px; padding: 12px 14px; margin-bottom: 10px; }`,
    'templates/styled.html': `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>CampusBoard</title>
  <link rel="stylesheet" href="{{ css_url }}">
</head>
<body>
  <h1>CampusBoard</h1>
  {% for n in notices %}
    <article class="card">{{ n }}</article>
  {% endfor %}
</body>
</html>`,
  },
  starterCode: `from flask import Flask, render_template, url_for

app = Flask(__name__)

NOTICES = [
    "Library open until 8 PM during exam week.",
    "Submit Python Lab Journal before Friday.",
]

@app.route("/")
def home():
    # TODO: Replace the broken path below with url_for("static", filename="style.css")
    css_url = "/wrong/style.css"
    return render_template("styled.html", notices=NOTICES, css_url=css_url)
`,
  solutionCode: `from flask import Flask, render_template, url_for

app = Flask(__name__)

NOTICES = [
    "Library open until 8 PM during exam week.",
    "Submit Python Lab Journal before Friday.",
]

@app.route("/")
def home():
    css_url = url_for("static", filename="style.css")
    return render_template("styled.html", notices=NOTICES, css_url=css_url)
`,
  checkPreviews: [
    { id: 'home-ok', label: 'GET / returns HTTP 200 OK' },
    { id: 'css-link', label: 'HTML links to /static/style.css via url_for' },
    { id: 'static-served', label: 'GET /static/style.css returns 200 with CSS' },
  ],
  checkScript: `
def run_checks(client):
    res = client.get("/")
    html = res.get_data(as_text=True)
    css_res = client.get("/static/style.css")
    css = css_res.get_data(as_text=True)
    has_link = "/static/style.css" in html
    return [
        {
            "id": "home-ok",
            "label": "GET / returns HTTP 200 OK",
            "passed": res.status_code == 200,
            "detail": f"Got status {res.status_code}.",
        },
        {
            "id": "css-link",
            "label": "HTML links to /static/style.css via url_for",
            "passed": has_link,
            "detail": "Found /static/style.css link." if has_link else "Set css_url = url_for('static', filename='style.css').",
        },
        {
            "id": "static-served",
            "label": "GET /static/style.css returns 200 with CSS",
            "passed": css_res.status_code == 200 and ".card" in css,
            "detail": f"Status {css_res.status_code}. Flask automatically serves static/style.css.",
        },
    ]
`,
  hints: [
    'Use Flask’s `url_for` helper which is already imported at line 1.',
    'The first argument is the endpoint name `"static"`, and the keyword argument is `filename="style.css"`.',
    'Write `css_url = url_for("static", filename="style.css")` inside `home()`.',
  ],
  examNote: {
    definition:
      '**Static files** (CSS, JS, images) are assets served unchanged from Flask’s `static/` directory. `url_for("static", filename="...")` builds reliable URLs for them.',
    likelyQuestion:
      'Why should you use `url_for()` instead of hard-coding URLs in Flask templates?',
    modelAnswer:
      '`url_for()` generates URLs dynamically from route names, preventing broken links if routes change or the app is deployed under a sub-path.',
  },
};
