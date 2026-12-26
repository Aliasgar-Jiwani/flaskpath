import type { TicketContent } from '../../../types/curriculum';

export const u2_6: TicketContent = {
  id: 'u2-6',
  unitId: 'u2',
  order: 6,
  title: 'Validation and error messages',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  isBugClinic: true,
  defaultPath: '/add',
  request:
    'Bug Clinic! Students are submitting empty titles and 2-letter spam notices, and Flask crashes on bad input. Fix the validation so short/blank titles return HTTP 400 with a clear error message.',
  learn: {
    summary: [
      'Never trust HTML `required` attributes alone — anyone can bypass browser checks. Always **validate on the server** inside your Flask route.',
      'Strip whitespace first (`title = request.form.get("title", "").strip()`). Reject empty strings or titles shorter than 5 characters by re-rendering the form with an `error` message and HTTP status **400 Bad Request**.',
    ],
    exampleLabel: 'Example: server-side validation returning 400',
    exampleCode: `if len(title) < 5:
    error = "Title must be at least 5 characters."
    return render_template("add.html", error=error), 400`,
    flow: {
      includeDatabase: false,
      captions: [
        '1. User submits blank or short notice via POST `/add`.',
        '2. Flask trims spaces and checks `len(title) < 5`.',
        '3. Validation fails, so `NOTICES` is NOT modified.',
        '4. Template renders again with a visible error banner and status 400.',
        '5. Valid titles (5+ chars) save and redirect to `/`.',
      ],
    },
  },
  predict: {
    question: 'Why should we call `.strip()` before checking `len(title) < 5`?',
    options: [
      'To convert the title to lowercase',
      'So `"     "` (5 spaces) does not count as a valid notice',
      'Because Flask crashes without `.strip()`',
    ],
    correctIndex: 1,
    explanation:
      'Five blank spaces have `len("     ") == 5`, so without `.strip()` an invisible empty notice would sneak past validation.',
  },
  extraFiles: {
    'templates/val_form.html': `<!doctype html><html><body style="font-family: system-ui, sans-serif; padding: 16px;">
  <h1>Post a Notice</h1>
  {% if error %}
    <div style="background:#fceaea; color:#991b1b; border:1px solid #e39c9c; padding:10px; border-radius:6px; margin-bottom:12px;">
      <strong>Error:</strong> {{ error }}
    </div>
  {% endif %}
  <form method="POST" action="/add">
    <label for="title">Title (min 5 characters)</label><br>
    <input id="title" name="title" type="text" value="{{ title or '' }}" style="padding:8px; width:100%; max-width:320px; margin:8px 0;"><br>
    <button type="submit" style="padding:8px 14px;">Submit</button>
  </form>
  <p><a href="/">View board</a></p>
</body></html>`,
  },
  starterCode: `from flask import Flask, render_template, request, redirect, url_for

app = Flask(__name__)

NOTICES = ["Semester II Classes Begin Monday"]

@app.route("/")
def home():
    items = "".join(f"<li>{n}</li>" for n in NOTICES)
    return f"<h1>CampusBoard</h1><a href='/add'>Add notice</a><ul>{items}</ul>"

# BUG CLINIC: This route accepts blank spaces and tiny titles,
# and has a bug where it checks the wrong field name ("heading").
@app.route("/add", methods=["GET", "POST"])
def add_notice():
    if request.method == "POST":
        title = request.form.get("heading", "")
        NOTICES.append(title)
        return redirect(url_for("home"))
    return render_template("val_form.html", error=None, title="")
`,
  solutionCode: `from flask import Flask, render_template, request, redirect, url_for

app = Flask(__name__)

NOTICES = ["Semester II Classes Begin Monday"]

@app.route("/")
def home():
    items = "".join(f"<li>{n}</li>" for n in NOTICES)
    return f"<h1>CampusBoard</h1><a href='/add'>Add notice</a><ul>{items}</ul>"

@app.route("/add", methods=["GET", "POST"])
def add_notice():
    if request.method == "POST":
        title = request.form.get("title", "").strip()
        if not title:
            return render_template("val_form.html", error="Title is required.", title=title), 400
        if len(title) < 5:
            return render_template("val_form.html", error="Title must be at least 5 characters.", title=title), 400
        NOTICES.append(title)
        return redirect(url_for("home"))
    return render_template("val_form.html", error=None, title="")
`,
  checkPreviews: [
    { id: 'blank-400', label: 'Blank/space-only title returns 400 with error message' },
    { id: 'short-400', label: 'Short title ("Hi") returns 400 with error message' },
    { id: 'valid-ok', label: 'Valid title ("Library Extended Hours") saves and redirects' },
    { id: 'no-spam', label: 'Rejected inputs are not added to NOTICES' },
  ],
  checkScript: `
def run_checks(client):
    r_blank = client.post("/add", data={"title": "     "})
    b_blank = r_blank.get_data(as_text=True).lower()
    r_short = client.post("/add", data={"title": "Hi"})
    b_short = r_short.get_data(as_text=True).lower()
    r_ok = client.post("/add", data={"title": "Library Extended Hours"}, follow_redirects=False)
    h_body = client.get("/").get_data(as_text=True)

    return [
        {
            "id": "blank-400",
            "label": "Blank/space-only title returns 400 with error message",
            "passed": r_blank.status_code == 400 and "error" in b_blank,
            "detail": f"Got status {r_blank.status_code}. Check field name 'title', call .strip(), and return 400.",
        },
        {
            "id": "short-400",
            "label": 'Short title ("Hi") returns 400 with error message',
            "passed": r_short.status_code == 400 and ("5" in b_short or "short" in b_short or "least" in b_short),
            "detail": f"Got status {r_short.status_code}. Require at least 5 characters.",
        },
        {
            "id": "valid-ok",
            "label": 'Valid title ("Library Extended Hours") saves and redirects',
            "passed": r_ok.status_code in (301, 302, 303) and "Library Extended Hours" in h_body,
            "detail": f"Got status {r_ok.status_code}. Valid titles must append and redirect to /.",
        },
        {
            "id": "no-spam",
            "label": "Rejected inputs are not added to NOTICES",
            "passed": "<li>Hi</li>" not in h_body and "<li>     </li>" not in h_body,
            "detail": "Do not append to NOTICES before validation passes.",
        },
    ]
`,
  hints: [
    'Bug 1: the form input is named `"title"`, not `"heading"`. Change `request.form.get("heading", "")` to `request.form.get("title", "").strip()`.',
    'Bug 2: validate before appending. Check `if not title:` and `if len(title) < 5:`.',
    'When validation fails, return `render_template("val_form.html", error="Title must be at least 5 characters.", title=title), 400`.',
  ],
  examNote: {
    definition:
      '**Server-side validation** checks user input inside the Flask route before storing or acting on it, returning **400 Bad Request** and helpful messages for invalid submissions.',
    likelyQuestion:
      'Why is client-side HTML validation (like `required`) not enough on its own?',
    modelAnswer:
      'Users or attackers can disable browser checks or send raw HTTP requests directly with tools like `curl` or Postman. Server-side validation guarantees data integrity and security.',
  },
};
