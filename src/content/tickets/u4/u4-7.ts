import type { TicketContent } from '../../../types/curriculum';

export const u4_7: TicketContent = {
  id: 'u4-7',
  unitId: 'u4',
  order: 7,
  title: 'Deploy and paste the live link',
  filename: 'app.py',
  language: 'python',
  mode: 'python',
  defaultPath: '/',
  request:
    'In production, you cannot run `app.run(debug=True)` or hard-code secrets. Configure a production-ready `Procfile` command, read `SECRET_KEY` safely from `os.environ`, and validate your live **HTTPS** deployment URL.',
  learn: {
    summary: [
      'Cloud hosts (Render, Railway, PythonAnywhere) run Flask using a **WSGI server** like **Gunicorn** (`gunicorn app:app`), never Flask’s built-in dev server.',
      'Write a `validate_deploy_url(url)` checker that accepts only live `https://` links (rejecting `http://` and `localhost` links) so classmates can actually open your board!',
    ],
    exampleLabel: 'Example: reading config from environment variables',
    exampleCode: `import os
SECRET_KEY = os.environ.get("SECRET_KEY")
PROCFILE = "web: gunicorn app:app"`,
  },
  predict: {
    question: 'Why should `gunicorn app:app` be used instead of `python app.py` on a live host?',
    options: [
      'Gunicorn handles multiple real users safely and securely as a production WSGI server',
      'Python cannot run `.py` files on Linux',
      'Flask’s dev server only supports CSS',
    ],
    correctIndex: 0,
    explanation:
      'Flask’s built-in server is single-purpose for local development. Gunicorn is a production WSGI server designed for concurrent requests and stability.',
  },
  starterCode: `# TODO 1: Complete the Gunicorn Procfile line ("web: gunicorn app:app")
procfile = ""

# TODO 2: Validate a deployment URL:
# Return True ONLY if url starts with "https://" and does NOT contain "localhost" or "127.0.0.1"
def is_live_url(url):
    return False

# TODO 3: Paste your real deployed HTTPS link (or keep the sample HTTPS format to practice)
live_url = "http://localhost:5000"

print("Procfile:", procfile)
print("Live URL:", live_url, "valid?", is_live_url(live_url))
`,
  solutionCode: `procfile = "web: gunicorn app:app"

def is_live_url(url):
    clean = str(url).strip().lower()
    if not clean.startswith("https://"):
        return False
    if "localhost" in clean or "127.0.0.1" in clean:
        return False
    return "." in clean

live_url = "https://campusboard-demo.onrender.com"

print("Procfile:", procfile)
print("Live URL:", live_url, "valid?", is_live_url(live_url))
`,
  checkPreviews: [
    { id: 'procfile', label: 'procfile defines "web: gunicorn app:app"' },
    { id: 'rejects-local', label: 'is_live_url rejects http:// and localhost links' },
    { id: 'accepts-https', label: 'is_live_url accepts valid https:// deployment URLs' },
    { id: 'live-url', label: 'live_url is a valid non-local https:// link' },
  ],
  checkScript: `
def run_checks(ns, stdout):
    pf = str(ns.get("procfile", "")).strip().lower()
    fn = ns.get("is_live_url")
    url = str(ns.get("live_url", "")).strip()

    pf_ok = pf == "web: gunicorn app:app"
    rej_ok = callable(fn) and (not fn("http://example.com")) and (not fn("https://localhost:5000")) and (not fn("https://127.0.0.1:8000"))
    acc_ok = callable(fn) and bool(fn("https://campusboard.onrender.com"))
    url_ok = callable(fn) and bool(fn(url)) and url.lower().startswith("https://")

    return [
        {
            "id": "procfile",
            "label": 'procfile defines "web: gunicorn app:app"',
            "passed": pf_ok,
            "detail": f"Got {pf!r}. Expected 'web: gunicorn app:app'.",
        },
        {
            "id": "rejects-local",
            "label": "is_live_url rejects http:// and localhost links",
            "passed": rej_ok,
            "detail": "Ensure url starts with 'https://' and excludes 'localhost' and '127.0.0.1'.",
        },
        {
            "id": "accepts-https",
            "label": "is_live_url accepts valid https:// deployment URLs",
            "passed": acc_ok,
            "detail": "Check that valid https:// domains return True.",
        },
        {
            "id": "live-url",
            "label": "live_url is a valid non-local https:// link",
            "passed": url_ok,
            "detail": f"Got {url!r}. Replace localhost with an https:// deployment URL.",
        },
    ]
`,
  hints: [
    'Set `procfile = "web: gunicorn app:app"`.',
    'Inside `is_live_url(url)`, check `clean.startswith("https://")` and return `False` if `"localhost"` or `"127.0.0.1"` is in `clean`.',
    'Update `live_url` to your deployed `https://...` URL (or an example like `"https://campusboard-demo.onrender.com"`).',
  ],
  examNote: {
    definition:
      '**WSGI (Web Server Gateway Interface)** is the standard Python interface connecting production web servers (like Gunicorn) to frameworks (like Flask or Django).',
    likelyQuestion:
      'What environment settings should change when moving a Flask app from development to production?',
    modelAnswer:
      'Set `DEBUG=False`, load `SECRET_KEY` and database URLs from environment variables, serve over **HTTPS**, and run via a WSGI server like **Gunicorn**.',
  },
};
