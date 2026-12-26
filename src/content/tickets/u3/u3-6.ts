import type { TicketContent } from '../../../types/curriculum';

export const u3_6: TicketContent = {
  id: 'u3-6',
  unitId: 'u3',
  order: 6,
  title: 'Authorisation: only the admin can delete',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/',
  request:
    'Students can log in now — but right now ANY logged-in user (or guest!) can delete notices. Guard `POST /delete/<int:notice_id>` so guests get **401**, students get **403**, and only `admin` can delete.',
  learn: {
    summary: [
      '**Authentication** asks *"Who are you?"* (401 Unauthorized when not logged in). **Authorisation** asks *"Are you allowed to do this?"* (403 Forbidden when logged in without permission).',
      'Hiding a Delete button in HTML is not security — attackers can POST straight to `/delete/1`. Always check `session.get("role") == "admin"` inside the route.',
    ],
    exampleLabel: 'Example: guarding an admin-only route',
    exampleCode: `if "user" not in session:
    return ("Please log in first", 401)
if session.get("role") != "admin":
    return ("Admin access required", 403)`,
    flow: {
      includeDatabase: true,
      captions: [
        '1. User sends POST `/delete/1`.',
        '2. Flask checks `session.get("user")` → if missing, returns 401.',
        '3. Flask checks `session.get("role")` → if `"student"`, returns 403.',
        '4. Only when `role == "admin"` does the route delete from SQLite.',
        '5. Notices stay protected even if someone calls the URL directly.',
        '6. Browser displays updated board or clear error status.',
      ],
    },
  },
  predict: {
    question: 'A student **is** logged in, and sends `POST /delete/1` directly. Which HTTP status code should Flask return?',
    options: ['200 OK', '401 Unauthorized', '403 Forbidden'],
    correctIndex: 2,
    explanation:
      'Use **401** when the user is not logged in yet, and **403 Forbidden** when they are authenticated but lack permission.',
  },
  starterCode: `from flask import Flask, session, redirect, url_for

app = Flask(__name__)
app.secret_key = "rbac-demo-key"

NOTICES = {1: "Mid-Sem Exam Schedule", 2: "Lab Closes at 5 PM"}

@app.route("/")
def home():
    user = session.get("user", "guest")
    role = session.get("role", "none")
    rows = "".join(
        f"<li>#{i} {t} <form style='display:inline' method='POST' action='/delete/{i}'><button>Delete</button></form></li>"
        for i, t in NOTICES.items()
    )
    return (
        f"<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        f"<h1>CampusBoard</h1>"
        f"<p>Signed in as <strong>{user}</strong> (role: {role}) · "
        f"<a href='/as/student'>Act as student</a> | <a href='/as/admin'>Act as admin</a> | <a href='/logout'>Log out</a></p>"
        f"<ul>{rows}</ul></main>"
    )

@app.route("/as/<role>")
def act_as(role):
    if role in ("student", "admin"):
        session["user"] = "demo_" + role
        session["role"] = role
    return redirect(url_for("home"))

@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("home"))

@app.route("/delete/<int:notice_id>", methods=["POST"])
def delete_notice(notice_id):
    # TODO:
    # 1. If "user" is not in session -> return ("Login required", 401)
    # 2. If session.get("role") != "admin" -> return ("Forbidden: admin only", 403)
    NOTICES.pop(notice_id, None)
    return redirect(url_for("home"))
`,
  solutionCode: `from flask import Flask, session, redirect, url_for

app = Flask(__name__)
app.secret_key = "rbac-demo-key"

NOTICES = {1: "Mid-Sem Exam Schedule", 2: "Lab Closes at 5 PM"}

@app.route("/")
def home():
    user = session.get("user", "guest")
    role = session.get("role", "none")
    rows = "".join(
        f"<li>#{i} {t} <form style='display:inline' method='POST' action='/delete/{i}'><button>Delete</button></form></li>"
        for i, t in NOTICES.items()
    )
    return (
        f"<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        f"<h1>CampusBoard</h1>"
        f"<p>Signed in as <strong>{user}</strong> (role: {role}) · "
        f"<a href='/as/student'>Act as student</a> | <a href='/as/admin'>Act as admin</a> | <a href='/logout'>Log out</a></p>"
        f"<ul>{rows}</ul></main>"
    )

@app.route("/as/<role>")
def act_as(role):
    if role in ("student", "admin"):
        session["user"] = "demo_" + role
        session["role"] = role
    return redirect(url_for("home"))

@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("home"))

@app.route("/delete/<int:notice_id>", methods=["POST"])
def delete_notice(notice_id):
    if "user" not in session:
        return ("Login required", 401)
    if session.get("role") != "admin":
        return ("Forbidden: admin only", 403)
    NOTICES.pop(notice_id, None)
    return redirect(url_for("home"))
`,
  checkPreviews: [
    { id: 'guest-401', label: 'Guest POST /delete/1 returns 401 and keeps notice' },
    { id: 'student-403', label: 'Student POST /delete/1 returns 403 and keeps notice' },
    { id: 'admin-ok', label: 'Admin POST /delete/1 succeeds and deletes notice #1' },
  ],
  checkScript: `
def run_checks(client):
    notices = client.application.view_functions["home"].__globals__["NOTICES"]
    notices.clear()
    notices[1] = "Mid-Sem Exam Schedule"
    notices[2] = "Lab Closes at 5 PM"

    client.get("/logout")
    r_guest = client.post("/delete/1")
    guest_ok = r_guest.status_code == 401 and 1 in notices

    client.get("/as/student")
    r_student = client.post("/delete/1")
    student_ok = r_student.status_code == 403 and 1 in notices

    client.get("/as/admin")
    r_admin = client.post("/delete/1", follow_redirects=False)
    admin_ok = r_admin.status_code in (200, 302) and 1 not in notices and 2 in notices

    return [
        {
            "id": "guest-401",
            "label": "Guest POST /delete/1 returns 401 and keeps notice",
            "passed": guest_ok,
            "detail": f"Got status {r_guest.status_code}. Check if 'user' not in session -> 401.",
        },
        {
            "id": "student-403",
            "label": "Student POST /delete/1 returns 403 and keeps notice",
            "passed": student_ok,
            "detail": f"Got status {r_student.status_code}. Check if session.get('role') != 'admin' -> 403.",
        },
        {
            "id": "admin-ok",
            "label": "Admin POST /delete/1 succeeds and deletes notice #1",
            "passed": admin_ok,
            "detail": f"Got status {r_admin.status_code}, remaining={list(notices.keys())}.",
        },
    ]
`,
  hints: [
    'At the top of `delete_notice`, check `if "user" not in session: return ("Login required", 401)`.',
    'Right below it, check `if session.get("role") != "admin": return ("Forbidden: admin only", 403)`.',
    'Only call `NOTICES.pop(notice_id, None)` after both checks pass.',
  ],
  examNote: {
    definition:
      '**Authentication** verifies identity (login). **Authorisation** verifies permissions (roles like `student` vs `admin`).',
    likelyQuestion:
      'Contrast HTTP `401 Unauthorized` and `403 Forbidden` with a web app example.',
    modelAnswer:
      '`401` is returned when a visitor is not logged in (unauthenticated). `403` is returned when a logged-in student tries to access an admin-only action such as deleting notices.',
  },
};
