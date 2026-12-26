import type { TicketContent } from '../../../types/curriculum';

export const u3_5: TicketContent = {
  id: 'u3-5',
  unitId: 'u3',
  order: 5,
  title: 'Sign-up and login with hashed passwords',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/signup',
  request:
    'Students need accounts before posting notices. Store **hashed passwords** (never plain text!) using Werkzeug’s `generate_password_hash(..., method="pbkdf2:sha256")` and verify logins with `check_password_hash`.',
  learn: {
    summary: [
      'Never save raw passwords in a database — if the DB leaks, every user is compromised. Use `generate_password_hash(password, method="pbkdf2:sha256")` to create a **salted one-way hash**.',
      'On login, fetch the stored hash and call `check_password_hash(stored_hash, password)`. When it returns `True`, store the username in `session["user"]`.',
    ],
    exampleLabel: 'Example: hashing and checking passwords with Werkzeug',
    exampleCode: `from werkzeug.security import generate_password_hash, check_password_hash

pw_hash = generate_password_hash("secret123", method="pbkdf2:sha256")
print(check_password_hash(pw_hash, "secret123"))  # True`,
    flow: {
      includeDatabase: true,
      captions: [
        '1. Student submits Sign-up form via POST `/signup`.',
        '2. Flask hashes the password with `pbkdf2:sha256` + random salt.',
        '3. Only the hash (never raw text) is inserted into `USERS`.',
        '4. On POST `/login`, Flask checks the hash with `check_password_hash`.',
        '5. If valid, `session["user"]` is set in a signed cookie.',
        '6. Browser stays logged in across requests!',
      ],
    },
  },
  predict: {
    question: 'If two students both sign up with the exact same password `"python123"`, will their `pbkdf2:sha256` hashes be identical?',
    options: [
      'Yes, identical passwords always produce the same hash',
      'No, Werkzeug adds a random salt to each hash',
      'It depends on the username length',
    ],
    correctIndex: 1,
    explanation:
      'Werkzeug automatically generates a unique random **salt** for every password, so identical passwords still produce completely different stored hashes.',
  },
  starterCode: `from flask import Flask, request, session
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.secret_key = "auth-demo-secret"

# In-memory user store: username -> password_hash
USERS = {}

@app.route("/signup", methods=["GET", "POST"])
def signup():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        if not username or not password:
            return ("Username and password required", 400)
        # TODO 1: Hash password with method="pbkdf2:sha256" instead of saving plain text!
        USERS[username] = password
        return f"Account created for {username}. <a href='/login'>Log in</a>"
    return (
        "<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        "<h1>Sign Up</h1>"
        "<form method='POST'>"
        "<input name='username' placeholder='Username' required style='display:block;padding:8px;margin:8px 0;'>"
        "<input name='password' type='password' placeholder='Password' required style='display:block;padding:8px;margin:8px 0;'>"
        "<button type='submit' style='padding:8px 14px;'>Create account</button>"
        "</form><p><a href='/login'>Already have an account?</a></p></main>"
    )

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        stored = USERS.get(username)
        # TODO 2: Verify with check_password_hash(stored, password)
        if stored and stored == password:
            session["user"] = username
            return f"Welcome, {username}!"
        return ("Invalid username or password", 401)
    return (
        "<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        "<h1>Log In</h1>"
        "<form method='POST'>"
        "<input name='username' placeholder='Username' required style='display:block;padding:8px;margin:8px 0;'>"
        "<input name='password' type='password' placeholder='Password' required style='display:block;padding:8px;margin:8px 0;'>"
        "<button type='submit' style='padding:8px 14px;'>Log in</button>"
        "</form></main>"
    )
`,
  solutionCode: `from flask import Flask, request, session
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.secret_key = "auth-demo-secret"

# In-memory user store: username -> password_hash
USERS = {}

@app.route("/signup", methods=["GET", "POST"])
def signup():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        if not username or not password:
            return ("Username and password required", 400)
        USERS[username] = generate_password_hash(password, method="pbkdf2:sha256")
        return f"Account created for {username}. <a href='/login'>Log in</a>"
    return (
        "<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        "<h1>Sign Up</h1>"
        "<form method='POST'>"
        "<input name='username' placeholder='Username' required style='display:block;padding:8px;margin:8px 0;'>"
        "<input name='password' type='password' placeholder='Password' required style='display:block;padding:8px;margin:8px 0;'>"
        "<button type='submit' style='padding:8px 14px;'>Create account</button>"
        "</form><p><a href='/login'>Already have an account?</a></p></main>"
    )

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        stored = USERS.get(username)
        if stored and check_password_hash(stored, password):
            session["user"] = username
            return f"Welcome, {username}!"
        return ("Invalid username or password", 401)
    return (
        "<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        "<h1>Log In</h1>"
        "<form method='POST'>"
        "<input name='username' placeholder='Username' required style='display:block;padding:8px;margin:8px 0;'>"
        "<input name='password' type='password' placeholder='Password' required style='display:block;padding:8px;margin:8px 0;'>"
        "<button type='submit' style='padding:8px 14px;'>Log in</button>"
        "</form></main>"
    )
`,
  checkPreviews: [
    { id: 'hashed', label: 'Stores a pbkdf2:sha256 hash instead of plain text' },
    { id: 'login-ok', label: 'Correct password logs in (200 OK) and sets session' },
    { id: 'login-bad', label: 'Wrong password is rejected with HTTP 401' },
  ],
  checkScript: `
def run_checks(client):
    users = client.application.view_functions["signup"].__globals__["USERS"]
    users.clear()
    client.post("/signup", data={"username": "priya", "password": "MyPassword99"})
    stored = users.get("priya", "")
    is_hashed = isinstance(stored, str) and stored != "MyPassword99" and stored.startswith("pbkdf2:sha256")

    bad = client.post("/login", data={"username": "priya", "password": "wrong"})
    good = client.post("/login", data={"username": "priya", "password": "MyPassword99"})
    with client.session_transaction() as sess:
        logged_user = sess.get("user")

    return [
        {
            "id": "hashed",
            "label": "Stores a pbkdf2:sha256 hash instead of plain text",
            "passed": is_hashed,
            "detail": f"Stored value started with: {str(stored)[:20]!r}. Use generate_password_hash(password, method='pbkdf2:sha256').",
        },
        {
            "id": "login-ok",
            "label": "Correct password logs in (200 OK) and sets session",
            "passed": good.status_code == 200 and logged_user == "priya",
            "detail": f"Status {good.status_code}, session user={logged_user!r}. Use check_password_hash(stored, password).",
        },
        {
            "id": "login-bad",
            "label": "Wrong password is rejected with HTTP 401",
            "passed": bad.status_code == 401,
            "detail": f"Got status {bad.status_code} for wrong password.",
        },
    ]
`,
  hints: [
    'In `signup()`, replace `USERS[username] = password` with `USERS[username] = generate_password_hash(password, method="pbkdf2:sha256")`.',
    'In `login()`, replace `stored == password` with `check_password_hash(stored, password)`.',
    'Always pass `method="pbkdf2:sha256"` so password hashing works reliably in browser Python (Pyodide) as well as servers.',
  ],
  examNote: {
    definition:
      '**Password hashing** transforms a password into an irreversible digest using a slow algorithm (like PBKDF2, bcrypt, or Argon2) combined with a unique random **salt**.',
    likelyQuestion:
      'Why should passwords be **hashed** with a salt rather than encrypted or stored in plain text?',
    modelAnswer:
      'Encryption is reversible if the key leaks; plain text exposes everyone immediately. Salted hashes are one-way and slow down brute-force attacks while preventing identical passwords from sharing hashes.',
  },
};
