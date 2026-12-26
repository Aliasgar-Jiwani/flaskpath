import type { TicketContent } from '../../../types/curriculum';

export const u2_1: TicketContent = {
  id: 'u2-1',
  unitId: 'u2',
  order: 1,
  title: 'First route',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/',
  request:
    'Students open the college notice board URL and get a 404 Not Found error. Add a home route `/` and an `/about` route so the board greets visitors and explains its purpose.',
  learn: {
    summary: [
      'A **route** maps a URL path (like `/` or `/about`) to a Python function. When a browser requests that URL, Flask runs the matching function and sends its return value back as the HTTP response.',
      'You connect a function to a URL with the `@app.route(...)` **decorator**. Flask automatically replies with status code **200 OK** when your function returns text or HTML.',
    ],
    exampleLabel: 'Example: a minimal Flask route',
    exampleCode: `from flask import Flask

app = Flask(__name__)

@app.route("/hello")
def hello():
    return "<h1>Hello, BCA-AI!</h1>"`,
    flow: {
      includeDatabase: false,
      captions: [
        '1. The browser sends an HTTP GET request for `/`.',
        '2. Flask matches `/` against your `@app.route("/")` rules.',
        '3. Flask calls your Python view function `home()`.',
        '4. The returned string or template becomes the HTML response body.',
        '5. The browser receives status 200 OK and renders the notice board.',
      ],
    },
  },
  predict: {
    question:
      'If your Flask app only defines `@app.route("/hello")` and a student opens `/`, what HTTP status code does Flask return?',
    options: ['200 OK', '404 Not Found', '500 Internal Server Error'],
    correctIndex: 1,
    explanation:
      'Flask returns **404 Not Found** whenever no route matches the requested URL. A 500 error only happens when matching Python code crashes.',
  },
  starterCode: `from flask import Flask

app = Flask(__name__)

# TODO 1: Add a route for "/" that returns HTML containing
# "CampusBoard" and a short welcome line for students.


# TODO 2: Add a route for "/about" that returns a short sentence
# about the G H Raisoni college notice board (mention "notice board").
`,
  solutionCode: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return (
        "<main style='font-family: system-ui, sans-serif; padding: 16px;'>"
        "<h1>CampusBoard</h1>"
        "<p>Welcome to the college notice board. Exam timetables and lab updates appear here.</p>"
        "<p><a href='/about'>About this board</a></p>"
        "</main>"
    )


@app.route("/about")
def about():
    return (
        "<main style='font-family: system-ui, sans-serif; padding: 16px;'>"
        "<h1>About CampusBoard</h1>"
        "<p>This college notice board helps BCA-AI students check announcements fast.</p>"
        "<p><a href='/'>Back to home</a></p>"
        "</main>"
    )
`,
  checkPreviews: [
    { id: 'home-200', label: 'GET / returns HTTP 200 OK' },
    { id: 'home-title', label: 'Home page mentions "CampusBoard"' },
    { id: 'about-200', label: 'GET /about returns HTTP 200 OK' },
    { id: 'about-text', label: '/about explains it is a "notice board"' },
    { id: 'unknown-404', label: 'Unknown URL /does-not-exist still returns 404' },
  ],
  checkScript: `
def run_checks(client):
    results = []

    res_home = client.get("/")
    home_body = res_home.get_data(as_text=True)
    results.append({
        "id": "home-200",
        "label": "GET / returns HTTP 200 OK",
        "passed": res_home.status_code == 200,
        "detail": f"Got status {res_home.status_code}." + (" Check @app.route('/')." if res_home.status_code != 200 else ""),
    })

    has_brand = "campusboard" in home_body.lower()
    results.append({
        "id": "home-title",
        "label": 'Home page mentions "CampusBoard"',
        "passed": res_home.status_code == 200 and has_brand,
        "detail": "Found CampusBoard in response." if has_brand else 'Add "CampusBoard" to the return value of your "/" route.',
    })

    res_about = client.get("/about")
    about_body = res_about.get_data(as_text=True)
    results.append({
        "id": "about-200",
        "label": "GET /about returns HTTP 200 OK",
        "passed": res_about.status_code == 200,
        "detail": f"Got status {res_about.status_code}." + (" Add @app.route('/about')." if res_about.status_code != 200 else ""),
    })

    has_notice = "notice board" in about_body.lower()
    results.append({
        "id": "about-text",
        "label": '/about explains it is a "notice board"',
        "passed": res_about.status_code == 200 and has_notice,
        "detail": 'Found "notice board" in /about.' if has_notice else 'Include the phrase "notice board" inside your /about response.',
    })

    res_404 = client.get("/does-not-exist")
    results.append({
        "id": "unknown-404",
        "label": "Unknown URL /does-not-exist still returns 404",
        "passed": res_404.status_code == 404,
        "detail": f"Got status {res_404.status_code}. Avoid using a catch-all route here.",
    })

    return results
`,
  hints: [
    'Start each route directly above a Python function with `@app.route("/")` and `@app.route("/about")`. Remember the leading `/` inside quotes.',
    'Give each route function a unique name — for example `def home():` and `def about():` — and make sure both end with a `return` statement returning a non-empty string.',
    'Inside `home()`, return HTML such as `"<h1>CampusBoard</h1><p>Welcome!</p>"`. Inside `about()`, mention `"notice board"` (you can also link between them with `<a href="/about">About</a>`).',
  ],
  examNote: {
    definition:
      'A **Flask route** binds a URL rule to a Python view function using the `@app.route(rule)` decorator. The view function returns an HTTP response (string, HTML, template, JSON, or redirect) to the client.',
    likelyQuestion:
      'What is the role of the `@app.route("/")` decorator in Flask, and what happens if a user requests a URL that has no matching route?',
    modelAnswer:
      '`@app.route("/")` registers the function below it in Flask’s URL map for the root path `/`. If a client requests an unregistered URL, Flask responds with HTTP status **404 Not Found**.',
  },
};
