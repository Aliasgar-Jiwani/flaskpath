import type { TicketContent } from '../../../types/curriculum';

export const u4_3: TicketContent = {
  id: 'u4-3',
  unitId: 'u4',
  order: 3,
  title: 'Custom error pages',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/missing-page',
  request:
    'Default browser error pages look cold and can leak stack details on 500 crashes. Add `@app.errorhandler(404)` and `@app.errorhandler(500)` returning friendly CampusBoard HTML pages with the right HTTP status codes.',
  learn: {
    summary: [
      'Use `@app.errorhandler(404)` to show a helpful CampusBoard page with a link back to `/` whenever someone visits a broken link.',
      'Always **return the status code as the second value** (`return html, 404`)! Forgetting `, 404` makes Flask reply `200 OK` for missing pages, confusing search engines and APIs.',
    ],
    exampleLabel: 'Example: custom 404 error handler',
    exampleCode: `@app.errorhandler(404)
def page_not_found(err):
    return ("<h1>404 — Notice not found</h1><a href='/'>Go home</a>", 404)`,
  },
  predict: {
    question: 'If `@app.errorhandler(404)` returns `"<h1>Not Found</h1>"` without `, 404`, what status code does Flask send?',
    options: ['404 Not Found', '200 OK', '500 Internal Server Error'],
    correctIndex: 1,
    explanation:
      'Flask defaults every string return value to **200 OK**. Error handlers MUST return `(body, 404)` or `(body, 500)` explicitly.',
  },
  starterCode: `from flask import Flask

app = Flask(__name__)

@app.route("/")
def home():
    return "<h1>CampusBoard</h1><p>Try visiting <a href='/missing'>/missing</a>.</p>"

@app.route("/boom")
def boom():
    raise RuntimeError("Simulated crash")

# TODO 1: Add @app.errorhandler(404) returning friendly HTML containing
# "404" and a link back to "/" with HTTP status 404.


# TODO 2: Add @app.errorhandler(500) returning safe HTML containing
# "Something went wrong" (without exposing the traceback) with HTTP status 500.
`,
  solutionCode: `from flask import Flask

app = Flask(__name__)

@app.route("/")
def home():
    return "<h1>CampusBoard</h1><p>Try visiting <a href='/missing'>/missing</a>.</p>"

@app.route("/boom")
def boom():
    raise RuntimeError("Simulated crash")

@app.errorhandler(404)
def not_found(err):
    return (
        "<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        "<h1>404 — Page not found</h1>"
        "<p>We could not find that notice or link.</p>"
        "<p><a href='/'>Return to CampusBoard</a></p>"
        "</main>",
        404,
    )

@app.errorhandler(500)
def server_error(err):
    return (
        "<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        "<h1>Something went wrong</h1>"
        "<p>Our team has been notified. Please try again shortly.</p>"
        "<p><a href='/'>Return to CampusBoard</a></p>"
        "</main>",
        500,
    )
`,
  checkPreviews: [
    { id: 'err-404', label: 'Missing URL returns custom 404 HTML with link to /' },
    { id: 'err-500', label: 'Crash on /boom returns friendly 500 without leaking traceback' },
    { id: 'home-200', label: 'GET / still returns 200 OK' },
  ],
  checkScript: `
def run_checks(client):
    r404 = client.get("/missing-page")
    b404 = r404.get_data(as_text=True)

    client.application.config["PROPAGATE_EXCEPTIONS"] = False
    r500 = client.get("/boom")
    b500 = r500.get_data(as_text=True)

    r_home = client.get("/")
    return [
        {
            "id": "err-404",
            "label": "Missing URL returns custom 404 HTML with link to /",
            "passed": r404.status_code == 404 and "404" in b404 and "href='/'" in b404.replace('"', "'"),
            "detail": f"Got status {r404.status_code}. Return HTML with a link to '/' and status 404.",
        },
        {
            "id": "err-500",
            "label": "Crash on /boom returns friendly 500 without leaking traceback",
            "passed": r500.status_code == 500 and "something went wrong" in b500.lower() and "simulated crash" not in b500.lower(),
            "detail": f"Got status {r500.status_code}. Return friendly 500 HTML without exposing error details.",
        },
        {
            "id": "home-200",
            "label": "GET / still returns 200 OK",
            "passed": r_home.status_code == 200,
            "detail": f"Got status {r_home.status_code}.",
        },
    ]
`,
  hints: [
    'Use `@app.errorhandler(404)` with `def not_found(err):` — remember the `err` parameter!',
    'Include `<a href="/">Return to CampusBoard</a>` and return `(html, 404)`.',
    'Add `@app.errorhandler(500)` returning a friendly `"Something went wrong"` message and status `500` (never print `err` to users).',
  ],
  examNote: {
    definition:
      'An **error handler** registered via `@app.errorhandler(code)` lets Flask serve branded, safe fallback responses for HTTP errors such as `404` and `500`.',
    likelyQuestion:
      'Why must `DEBUG = True` be turned OFF in production Flask deployments?',
    modelAnswer:
      'Debug mode exposes interactive tracebacks, source code, and the Werkzeug debugger, which attackers can exploit to steal secrets or execute arbitrary Python code on the server.',
  },
};
