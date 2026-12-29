import type { TicketContent } from '../../../types/curriculum';

export const u2_7: TicketContent = {
  id: 'u2-7',
  unitId: 'u2',
  order: 7,
  title: 'Responsive layout with Bootstrap',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/',
  request:
    'On a 360px phone screen the notices squeeze together, while on a laptop they stretch too wide. Apply Bootstrap-style responsive grid classes (`container`, `row`, `col-12 col-md-6`) inside `templates/grid.html` — simulated offline CSS is included so it renders without internet.',
  learn: {
    summary: [
      'Bootstrap’s **12-column grid** adapts automatically to screen size. Wrap cards inside `.container` → `.row` → `.col-12 col-md-6`.',
      '`col-12` makes each notice card full width on small phones (360px). `col-md-6` switches to **2 cards per row** on tablets and desktops (`≥ 768px`).',
    ],
    exampleLabel: 'Example: responsive 1-column mobile / 2-column desktop grid',
    exampleCode: `<div class="container">
  <div class="row">
    <div class="col-12 col-md-6">Card 1</div>
    <div class="col-12 col-md-6">Card 2</div>
  </div>
</div>`,
    flow: {
      includeDatabase: false,
      nodes: ['Server', 'Viewport', 'Phone', 'Laptop', 'Reader'],
      captions: [
        '1. Flask serves the rendered `templates/grid.html` page.',
        '2. Browser reads the `<meta name="viewport">` width.',
        '3. On 360px phones, `.col-12` stacks notice cards vertically.',
        '4. On laptops (`≥ 768px`), `.col-md-6` places 2 cards side by side.',
        '5. Users read notices comfortably with zero sideways scrolling.',
      ],
    },
  },
  predict: {
    question: 'In Bootstrap’s 12-column grid, how many `.col-md-4` cards fit on one desktop row?',
    options: ['2 cards', '3 cards', '4 cards'],
    correctIndex: 1,
    explanation:
      'Bootstrap rows have **12 columns**, and `12 ÷ 4 = 3`, so three `.col-md-4` cards fit across one row.',
  },
  extraFiles: {
    'static/bootstrap_mini.css': `*,*::before,*::after{box-sizing:border-box}
body{margin:0;font-family:system-ui,sans-serif;background:#f6f3ec;color:#1e2421}
.container{width:100%;max-width:960px;margin:0 auto;padding:16px}
.row{display:flex;flex-wrap:wrap;margin:-8px}
.row>*{padding:8px}
.col-12{width:100%}
@media(min-width:768px){.col-md-6{width:50%}.col-md-4{width:33.333%}}
.card{background:#fff;border:1px solid #d6cfc0;border-radius:8px;padding:14px;height:100%}
.badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;background:#f9ebe7;color:#b43418;font-weight:600}
.mb-3{margin-bottom:14px}`,
    'templates/grid.html': `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="/static/bootstrap_mini.css">
</head>
<body>
  <div class="{{ container_cls }}">
    <h1 class="mb-3">CampusBoard</h1>
    <div class="{{ row_cls }}">
      {% for n in notices %}
        <div class="{{ col_cls }}">
          <article class="card">
            <span class="badge">{{ n.tag }}</span>
            <h2 style="font-size:17px;margin:8px 0 4px;">{{ n.title }}</h2>
            <p style="margin:0;font-size:14px;color:#525852;">{{ n.body }}</p>
          </article>
        </div>
      {% endfor %}
    </div>
  </div>
</body>
</html>`,
  },
  starterCode: `from flask import Flask, render_template

app = Flask(__name__)

NOTICES = [
    {"tag": "Exam", "title": "Unit Test II", "body": "Room 304 at 10:00 AM."},
    {"tag": "Lab", "title": "Python Practical", "body": "Bring your GitHub link."},
    {"tag": "Event", "title": "AI Seminar", "body": "Main auditorium on Friday."},
    {"tag": "Notice", "title": "Fee Window", "body": "Closes 30th of this month."},
]

@app.route("/")
def home():
    # TODO: Set the Bootstrap grid class variables properly:
    # - container_cls = "container"
    # - row_cls = "row"
    # - col_cls = "col-12 col-md-6"
    return render_template(
        "grid.html",
        notices=NOTICES,
        container_cls="plain",
        row_cls="plain",
        col_cls="plain",
    )
`,
  solutionCode: `from flask import Flask, render_template

app = Flask(__name__)

NOTICES = [
    {"tag": "Exam", "title": "Unit Test II", "body": "Room 304 at 10:00 AM."},
    {"tag": "Lab", "title": "Python Practical", "body": "Bring your GitHub link."},
    {"tag": "Event", "title": "AI Seminar", "body": "Main auditorium on Friday."},
    {"tag": "Notice", "title": "Fee Window", "body": "Closes 30th of this month."},
]

@app.route("/")
def home():
    return render_template(
        "grid.html",
        notices=NOTICES,
        container_cls="container",
        row_cls="row",
        col_cls="col-12 col-md-6",
    )
`,
  checkPreviews: [
    { id: 'has-container', label: 'Uses Bootstrap .container wrapper' },
    { id: 'has-row', label: 'Uses Bootstrap .row wrapper' },
    { id: 'has-col', label: 'Cards use col-12 col-md-6 responsive columns' },
  ],
  checkScript: `
def run_checks(client):
    res = client.get("/")
    html = res.get_data(as_text=True)
    return [
        {
            "id": "has-container",
            "label": "Uses Bootstrap .container wrapper",
            "passed": 'class="container"' in html,
            "detail": 'Set container_cls="container".',
        },
        {
            "id": "has-row",
            "label": "Uses Bootstrap .row wrapper",
            "passed": 'class="row"' in html,
            "detail": 'Set row_cls="row".',
        },
        {
            "id": "has-col",
            "label": "Cards use col-12 col-md-6 responsive columns",
            "passed": "col-12" in html and "col-md-6" in html,
            "detail": 'Set col_cls="col-12 col-md-6" for 1-col mobile and 2-col desktop.',
        },
    ]
`,
  hints: [
    'Replace `"plain"` in `container_cls` with `"container"`.',
    'Replace `"plain"` in `row_cls` with `"row"`.',
    'Replace `"plain"` in `col_cls` with `"col-12 col-md-6"`.',
  ],
  examNote: {
    definition:
      '**Bootstrap** is a responsive front-end CSS framework built on a **12-column flexbox grid** with breakpoints (`sm`, `md`, `lg`, `xl`) and prebuilt components like cards and badges.',
    likelyQuestion:
      'What does the class combination `col-12 col-md-6 col-lg-4` do to a card across devices?',
    modelAnswer:
      'It displays 1 card per row on phones (`col-12`), 2 cards per row on medium tablets (`≥ 768px`, `col-md-6`), and 3 cards per row on large desktops (`≥ 992px`, `col-lg-4`).',
  },
};
