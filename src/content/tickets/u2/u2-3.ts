import type { TicketContent } from '../../../types/curriculum';

export const u2_3: TicketContent = {
  id: 'u2-3',
  unitId: 'u2',
  order: 3,
  title: 'Jinja templates and loops',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/',
  request:
    'HTML strings inside Python are getting messy. Move the page into `templates/notices.html` and pass the `NOTICES` list using `render_template`.',
  learn: {
    summary: [
      '**Jinja2** lets you keep HTML inside a separate file in the `templates/` folder. Call `render_template("notices.html", notices=NOTICES)` to fill the template with Python data.',
      'Inside the HTML file, `{{ var }}` prints a value (and safely escapes HTML), while `{% for n in notices %} ... {% endfor %}` repeats markup for every item in a list.',
    ],
    exampleLabel: 'Example: rendering a Jinja template',
    exampleCode: `from flask import Flask, render_template

@app.route("/")
def home():
    items = ["Exam Friday", "Lab closed"]
    return render_template("notices.html", notices=items)`,
    flow: {
      includeDatabase: false,
      captions: [
        '1. Browser sends GET `/` to the Flask app.',
        '2. Route `/` calls `home()`.',
        '3. `home()` prepares the Python `NOTICES` list.',
        '4. Jinja renders `templates/notices.html`, looping over each notice into HTML.',
        '5. Browser receives the clean, complete HTML notice board.',
      ],
    },
  },
  predict: {
    question: 'In Jinja2, which syntax prints a variable safely into HTML?',
    options: ['{% title %}', '{{ title }}', '<% title %>'],
    correctIndex: 1,
    explanation:
      'Double curly braces `{{ ... }}` output expressions and auto-escape HTML. `{% ... %}` is for logic blocks like `for` and `if`.',
  },
  extraFiles: {
    'templates/notices.html': `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>CampusBoard</title></head>
<body style="font-family: system-ui, sans-serif; padding: 16px;">
  <h1>CampusBoard</h1>
  <p>Total notices: <strong>{{ notices|length }}</strong></p>
  {% if notices %}
  <ul>
    {% for notice in notices %}
      <li>
        <strong>{{ notice.title }}</strong>
        <span style="color:#555;">({{ notice.category }})</span>
      </li>
    {% endfor %}
  </ul>
  {% else %}
    <p>No notices yet.</p>
  {% endif %}
</body>
</html>`,
  },
  starterCode: `from flask import Flask, render_template

app = Flask(__name__)

NOTICES = [
    {"title": "Mid-Sem Timetable", "category": "Exam"},
    {"title": "Python Lab Extra Session", "category": "Lab"},
    {"title": "AI Club Orientation", "category": "Event"},
]

@app.route("/")
def home():
    # TODO: Use render_template("notices.html", notices=NOTICES)
    # instead of returning plain text.
    return "Replace this with render_template!"
`,
  solutionCode: `from flask import Flask, render_template

app = Flask(__name__)

NOTICES = [
    {"title": "Mid-Sem Timetable", "category": "Exam"},
    {"title": "Python Lab Extra Session", "category": "Lab"},
    {"title": "AI Club Orientation", "category": "Event"},
]

@app.route("/")
def home():
    return render_template("notices.html", notices=NOTICES)
`,
  checkPreviews: [
    { id: 'status-200', label: 'GET / returns HTTP 200 OK' },
    { id: 'has-titles', label: 'All 3 notice titles appear via the Jinja loop' },
    { id: 'has-cats', label: 'Categories (Exam, Lab, Event) appear in HTML' },
    { id: 'has-count', label: 'Total notice count (3) is rendered' },
  ],
  checkScript: `
def run_checks(client):
    res = client.get("/")
    body = res.get_data(as_text=True)
    low = body.lower()
    all_titles = all(t.lower() in low for t in ["mid-sem timetable", "python lab extra session", "ai club orientation"])
    all_cats = all(c.lower() in low for c in ["(exam)", "(lab)", "(event)"])
    has_count = "3" in body and "total notices" in low
    return [
        {
            "id": "status-200",
            "label": "GET / returns HTTP 200 OK",
            "passed": res.status_code == 200,
            "detail": f"Got status {res.status_code}.",
        },
        {
            "id": "has-titles",
            "label": "All 3 notice titles appear via the Jinja loop",
            "passed": res.status_code == 200 and all_titles,
            "detail": "Check that you pass notices=NOTICES to render_template('notices.html', ...).",
        },
        {
            "id": "has-cats",
            "label": "Categories (Exam, Lab, Event) appear in HTML",
            "passed": res.status_code == 200 and all_cats,
            "detail": "Categories come from the Jinja loop in templates/notices.html.",
        },
        {
            "id": "has-count",
            "label": "Total notice count (3) is rendered",
            "passed": res.status_code == 200 and has_count,
            "detail": "templates/notices.html prints {{ notices|length }}.",
        },
    ]
`,
  hints: [
    'Keep `from flask import Flask, render_template` at the top of `app.py`.',
    'Inside `home()`, replace the return string with `return render_template("notices.html", notices=NOTICES)`.',
    'Notice the keyword name `notices=` must match the variable used inside `templates/notices.html` (`{% for notice in notices %}`).',
  ],
  examNote: {
    definition:
      '**Jinja2** is Flask’s default templating engine. It separates presentation (HTML) from Python logic and supports variables `{{ }}`, control blocks `{% %}`, filters `|`, and auto-escaping.',
    likelyQuestion:
      'Differentiate between `{{ ... }}` and `{% ... %}` in Jinja2 templates with one example each.',
    modelAnswer:
      '`{{ ... }}` evaluates and prints a value (e.g., `{{ notice.title }}`). `{% ... %}` executes control statements like loops and conditionals (e.g., `{% for n in notices %} ... {% endfor %}`).',
  },
};
