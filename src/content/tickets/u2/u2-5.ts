import type { TicketContent } from '../../../types/curriculum';

export const u2_5: TicketContent = {
  id: 'u2-5',
  unitId: 'u2',
  order: 5,
  title: 'Form handling with GET and POST',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/',
  request:
    'Teachers need a way to post new notices from the browser. Allow `/add` to accept both `GET` (show the form) and `POST` (read the submitted title and add it to the board).',
  learn: {
    summary: [
      'By default, `@app.route` only allows **GET**. Pass `methods=["GET", "POST"]` so the same URL can display a form on GET and process submitted data on POST.',
      'Read submitted form fields from `request.form.get("title", "")`. After adding a notice on POST, call `redirect(url_for("home"))` (Post/Redirect/Get) so refreshing the page does not submit twice.',
    ],
    exampleLabel: 'Example: handling GET and POST in one route',
    exampleCode: `from flask import request, redirect, url_for

@app.route("/add", methods=["GET", "POST"])
def add_notice():
    if request.method == "POST":
        title = request.form.get("title", "").strip()
        NOTICES.append(title)
        return redirect(url_for("home"))
    return render_template("add.html")`,
    flow: {
      includeDatabase: false,
      captions: [
        '1. Browser sends GET `/add` to load the HTML form.',
        '2. Teacher types a notice and presses Submit (POST `/add`).',
        '3. Flask routes POST `/add` to `add_notice()`, reading `request.form`.',
        '4. The new notice is appended and Flask sends a 302 redirect to `/`.',
        '5. Browser requests GET `/` and displays the updated notice board.',
      ],
    },
  },
  predict: {
    question: 'What status code does Flask return if a form sends POST to a route that forgot `methods=["GET", "POST"]`?',
    options: ['404 Not Found', '405 Method Not Allowed', '200 OK'],
    correctIndex: 1,
    explanation:
      'The URL exists, so it is not 404 — but the HTTP method is forbidden. Flask replies **405 Method Not Allowed**.',
  },
  extraFiles: {
    'templates/board.html': `<!doctype html><html><body style="font-family: system-ui, sans-serif; padding: 16px;">
  <h1>CampusBoard</h1>
  <p><a href="/add">+ Post a notice</a></p>
  <ul>{% for n in notices %}<li>{{ n }}</li>{% endfor %}</ul>
</body></html>`,
    'templates/add.html': `<!doctype html><html><body style="font-family: system-ui, sans-serif; padding: 16px;">
  <h1>Post a Notice</h1>
  <form method="POST" action="/add">
    <label for="title">Notice title</label><br>
    <input id="title" name="title" type="text" required style="padding:8px; width:100%; max-width:320px; margin:8px 0;"><br>
    <button type="submit" style="padding:8px 14px;">Publish notice</button>
  </form>
  <p><a href="/">Back to board</a></p>
</body></html>`,
  },
  starterCode: `from flask import Flask, render_template, request, redirect, url_for

app = Flask(__name__)

NOTICES = ["Welcome to Semester II!"]

@app.route("/")
def home():
    return render_template("board.html", notices=NOTICES)

# TODO: Allow both GET and POST on "/add"
@app.route("/add")
def add_notice():
    # TODO: If request.method == "POST":
    #   read request.form.get("title", "").strip()
    #   append to NOTICES if non-empty
    #   return redirect(url_for("home"))
    return render_template("add.html")
`,
  solutionCode: `from flask import Flask, render_template, request, redirect, url_for

app = Flask(__name__)

NOTICES = ["Welcome to Semester II!"]

@app.route("/")
def home():
    return render_template("board.html", notices=NOTICES)

@app.route("/add", methods=["GET", "POST"])
def add_notice():
    if request.method == "POST":
        title = request.form.get("title", "").strip()
        if title:
            NOTICES.append(title)
        return redirect(url_for("home"))
    return render_template("add.html")
`,
  checkPreviews: [
    { id: 'get-form', label: 'GET /add renders the HTML form (200 OK)' },
    { id: 'post-redirects', label: 'POST /add is accepted and redirects to /' },
    { id: 'notice-saved', label: 'Submitted notice appears on GET /' },
  ],
  checkScript: `
def run_checks(client):
    g = client.get("/add")
    g_body = g.get_data(as_text=True).lower()
    p = client.post("/add", data={"title": "Sports Day Friday"}, follow_redirects=False)
    home = client.get("/")
    h_body = home.get_data(as_text=True)
    return [
        {
            "id": "get-form",
            "label": "GET /add renders the HTML form (200 OK)",
            "passed": g.status_code == 200 and "<form" in g_body,
            "detail": f"Status {g.status_code}.",
        },
        {
            "id": "post-redirects",
            "label": "POST /add is accepted and redirects to /",
            "passed": p.status_code in (301, 302, 303),
            "detail": f"Got status {p.status_code}. Expected redirect (302) after adding methods=['GET', 'POST'].",
        },
        {
            "id": "notice-saved",
            "label": "Submitted notice appears on GET /",
            "passed": "Sports Day Friday" in h_body,
            "detail": "Read request.form.get('title') and append it to NOTICES.",
        },
    ]
`,
  hints: [
    'Update the decorator to `@app.route("/add", methods=["GET", "POST"])`.',
    'Inside `add_notice()`, check `if request.method == "POST":` and grab `title = request.form.get("title", "").strip()`.',
    'Append `title` to `NOTICES` (when non-empty) and `return redirect(url_for("home"))`.',
  ],
  examNote: {
    definition:
      'In HTTP forms, **GET** retrieves resources or sends parameters in the URL query string, while **POST** sends form data inside the request body (accessed via `request.form` in Flask).',
    likelyQuestion:
      'Explain the Post/Redirect/Get (PRG) pattern and why Flask routes commonly use `redirect()` after a POST.',
    modelAnswer:
      'PRG redirects the browser to a GET route after handling POST. If the user refreshes the page, the browser only repeats the safe GET instead of submitting the form a second time.',
  },
};
