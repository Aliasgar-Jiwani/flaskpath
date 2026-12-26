import type { TicketContent } from '../../../types/curriculum';

export const u4_1: TicketContent = {
  id: 'u4-1',
  unitId: 'u4',
  order: 1,
  title: 'Stop script injection',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/',
  request:
    'A security tester posted `<script>alert("hacked")</script>` as a notice title, and our raw f-string rendered it as live HTML (**XSS**)! Escape untrusted text using `markupsafe.escape` (or Jinja auto-escaping).',
  learn: {
    summary: [
      '**Cross-Site Scripting (XSS)** happens when user input containing `<script>` or `<img onerror=...>` is inserted directly into HTML without escaping, letting attackers run JavaScript inside other students’ browsers.',
      'Jinja templates auto-escape `{{ title }}` by default. Whenever you build HTML strings in Python, wrap user data in `escape(text)` from `markupsafe` so `<` becomes `&lt;`.',
    ],
    exampleLabel: 'Example: escaping user input safely',
    exampleCode: `from markupsafe import escape

safe_title = escape(user_input)
return f"<li>{safe_title}</li>"`,
  },
  predict: {
    question: 'What does `escape("<script>alert(1)</script>")` return?',
    options: [
      'It executes the script on the server',
      'It returns "&lt;script&gt;alert(1)&lt;/script&gt;" so the browser shows harmless text',
      'It deletes the entire notice',
    ],
    correctIndex: 1,
    explanation:
      'Escaping converts `<`, `>`, `&`, and quotes into HTML entities (`&lt;`, `&gt;`), so the browser prints them safely as text instead of executing code.',
  },
  starterCode: `from flask import Flask, request, redirect, url_for
from markupsafe import escape

app = Flask(__name__)

NOTICES = ["Welcome back to CampusBoard!"]

@app.route("/")
def home():
    # VULNERABLE: Raw f-string renders user HTML/scripts directly!
    # TODO: Wrap n with escape(n) so scripts render safely as text.
    items = "".join(f"<li>{n}</li>" for n in NOTICES)
    return (
        f"<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        f"<h1>CampusBoard (XSS Lab)</h1>"
        f"<form method='POST' action='/add' style='margin-bottom:12px;'>"
        f"<input name='title' placeholder='Try <script>alert(1)</script>' style='padding:6px;width:240px;'>"
        f"<button type='submit' style='padding:6px 12px;margin-left:6px;'>Post</button></form>"
        f"<ul>{items}</ul></main>"
    )

@app.route("/add", methods=["POST"])
def add():
    title = request.form.get("title", "").strip()
    if title:
        NOTICES.append(title)
    return redirect(url_for("home"))
`,
  solutionCode: `from flask import Flask, request, redirect, url_for
from markupsafe import escape

app = Flask(__name__)

NOTICES = ["Welcome back to CampusBoard!"]

@app.route("/")
def home():
    items = "".join(f"<li>{escape(n)}</li>" for n in NOTICES)
    return (
        f"<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        f"<h1>CampusBoard (XSS Lab)</h1>"
        f"<form method='POST' action='/add' style='margin-bottom:12px;'>"
        f"<input name='title' placeholder='Try <script>alert(1)</script>' style='padding:6px;width:240px;'>"
        f"<button type='submit' style='padding:6px 12px;margin-left:6px;'>Post</button></form>"
        f"<ul>{items}</ul></main>"
    )

@app.route("/add", methods=["POST"])
def add():
    title = request.form.get("title", "").strip()
    if title:
        NOTICES.append(title)
    return redirect(url_for("home"))
`,
  checkPreviews: [
    { id: 'script-blocked', label: '<script> payload is escaped as &lt;script&gt;' },
    { id: 'img-blocked', label: '<img onerror=...> payload cannot execute HTML' },
    { id: 'normal-ok', label: 'Normal notice text still renders clearly' },
  ],
  checkScript: `
def run_checks(client):
    notices = client.application.view_functions["home"].__globals__["NOTICES"]
    notices[:] = ["Welcome back to CampusBoard!"]
    client.post("/add", data={"title": "<script>alert('xss')</script>"})
    client.post("/add", data={"title": "<img src=x onerror=alert(1)>"})
    html = client.get("/").get_data(as_text=True)

    return [
        {
            "id": "script-blocked",
            "label": "<script> payload is escaped as &lt;script&gt;",
            "passed": "<script>" not in html.lower() and "&lt;script&gt;" in html.lower(),
            "detail": "Wrap user text with escape(n) from markupsafe (or use a Jinja template).",
        },
        {
            "id": "img-blocked",
            "label": "<img onerror=...> payload cannot execute HTML",
            "passed": "<img " not in html.lower() and "&lt;img" in html.lower(),
            "detail": "Unescaped <img onerror=...> runs JS even without <script> tags!",
        },
        {
            "id": "normal-ok",
            "label": "Normal notice text still renders clearly",
            "passed": "Welcome back to CampusBoard!" in html,
            "detail": "Normal text must remain untouched.",
        },
    ]
`,
  hints: [
    'Look at line 11: `items = "".join(f"<li>{n}</li>" for n in NOTICES)`.',
    'The `escape` function is already imported from `markupsafe` at line 2.',
    'Change `{n}` to `{escape(n)}` so every notice is HTML-escaped.',
  ],
  examNote: {
    definition:
      '**Cross-Site Scripting (XSS)** is an injection attack where malicious scripts are stored or reflected into a web page and executed inside victims’ browsers.',
    likelyQuestion:
      'How do Flask and Jinja2 protect against XSS by default, and when can developers accidentally break that protection?',
    modelAnswer:
      'Jinja2 auto-escapes `{{ ... }}` output inside HTML templates. Developers break it when using the `|safe` filter on untrusted data or concatenating raw user input into Python f-strings without `escape()`.',
  },
};
