import type { TicketContent } from '../../../types/curriculum';

export const u4_5: TicketContent = {
  id: 'u4-5',
  unitId: 'u4',
  order: 5,
  title: 'Safe file upload',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/upload',
  request:
    'Teachers want to attach PDF or PNG circulars to notices. Guard `POST /upload` so it **only allows** `.pdf`, `.png`, `.jpg` extensions and sanitizes filenames with Werkzeug’s `secure_filename()` (blocking `../../evil.py`!).',
  learn: {
    summary: [
      'Blindly saving `file.filename` is dangerous: attackers can upload executable scripts (`.py`, `.exe`) or use **path traversal** (`../../app.py`) to overwrite server files!',
      'Check the file extension against an **allowlist** (`{"pdf", "png", "jpg"}`) and always clean the name with `secure_filename()` from `werkzeug.utils`.',
    ],
    exampleLabel: 'Example: allowlist + secure_filename',
    exampleCode: `from werkzeug.utils import secure_filename

ALLOWED = {"pdf", "png", "jpg"}
def is_allowed(name):
    return "." in name and name.rsplit(".", 1)[1].lower() in ALLOWED

safe_name = secure_filename(file.filename)`,
  },
  predict: {
    question: 'What does `secure_filename("../../app.py")` return?',
    options: ['"../../app.py"', '"app.py"', 'Raises a ValueError'],
    correctIndex: 1,
    explanation:
      '`secure_filename()` strips directory traversal slashes (`../`) and unsafe characters, returning just `"app.py"` — then your extension allowlist rejects `.py`!',
  },
  starterCode: `from flask import Flask, request, jsonify
from werkzeug.utils import secure_filename

app = Flask(__name__)

ALLOWED_EXTENSIONS = {"pdf", "png", "jpg"}

def allowed_file(filename):
    # TODO 1: Return True only if filename has a "." and its lowercase
    # extension (after the last ".") is in ALLOWED_EXTENSIONS.
    return True

@app.route("/upload", methods=["GET", "POST"])
def upload():
    if request.method == "POST":
        f = request.files.get("attachment")
        if not f or not f.filename:
            return jsonify({"error": "No file selected"}), 400
        # TODO 2: Reject disallowed extensions with status 400
        # TODO 3: Sanitize filename using secure_filename(f.filename)
        saved_name = f.filename
        return jsonify({"saved": saved_name}), 200
    return (
        "<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        "<h1>Upload Notice Circular</h1>"
        "<p>Allowed: PDF, PNG, JPG</p>"
        "<form method='POST' enctype='multipart/form-data'>"
        "<input type='file' name='attachment' style='margin:8px 0;display:block;'>"
        "<button type='submit' style='padding:8px 14px;'>Check & Upload</button>"
        "</form></main>"
    )
`,
  solutionCode: `from flask import Flask, request, jsonify
from werkzeug.utils import secure_filename

app = Flask(__name__)

ALLOWED_EXTENSIONS = {"pdf", "png", "jpg"}

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route("/upload", methods=["GET", "POST"])
def upload():
    if request.method == "POST":
        f = request.files.get("attachment")
        if not f or not f.filename:
            return jsonify({"error": "No file selected"}), 400
        if not allowed_file(f.filename):
            return jsonify({"error": "File type not allowed"}), 400
        saved_name = secure_filename(f.filename)
        if not saved_name:
            return jsonify({"error": "Invalid filename"}), 400
        return jsonify({"saved": saved_name}), 200
    return (
        "<main style='font-family:system-ui,sans-serif;padding:16px;'>"
        "<h1>Upload Notice Circular</h1>"
        "<p>Allowed: PDF, PNG, JPG</p>"
        "<form method='POST' enctype='multipart/form-data'>"
        "<input type='file' name='attachment' style='margin:8px 0;display:block;'>"
        "<button type='submit' style='padding:8px 14px;'>Check & Upload</button>"
        "</form></main>"
    )
`,
  checkPreviews: [
    { id: 'blocks-py', label: 'Rejects shell/script file "evil.py" with 400' },
    { id: 'sanitizes', label: 'Sanitizes "../../exam timetable.pdf" safely' },
    { id: 'allows-png', label: 'Accepts valid "poster.PNG" (case-insensitive)' },
  ],
  checkScript: `
def run_checks(client):
    import io
    r_bad = client.post("/upload", data={"attachment": (io.BytesIO(b"print(1)"), "evil.py")}, content_type="multipart/form-data")
    r_trav = client.post("/upload", data={"attachment": (io.BytesIO(b"%PDF"), "../../exam timetable.pdf")}, content_type="multipart/form-data")
    j_trav = r_trav.get_json(silent=True) or {}
    r_png = client.post("/upload", data={"attachment": (io.BytesIO(b"PNG"), "poster.PNG")}, content_type="multipart/form-data")

    return [
        {
            "id": "blocks-py",
            "label": 'Rejects shell/script file "evil.py" with 400',
            "passed": r_bad.status_code == 400,
            "detail": f"Got status {r_bad.status_code}. Check allowed_file(f.filename) and return 400.",
        },
        {
            "id": "sanitizes",
            "label": 'Sanitizes "../../exam timetable.pdf" safely',
            "passed": r_trav.status_code == 200 and j_trav.get("saved") == "exam_timetable.pdf",
            "detail": f"Got saved={j_trav.get('saved')!r}. Use secure_filename(f.filename).",
        },
        {
            "id": "allows-png",
            "label": 'Accepts valid "poster.PNG" (case-insensitive)',
            "passed": r_png.status_code == 200,
            "detail": f"Got status {r_png.status_code}. Lowercase the extension before checking ALLOWED_EXTENSIONS.",
        },
    ]
`,
  hints: [
    'In `allowed_file`, return `"." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS`.',
    'In `upload()`, return `jsonify({"error": "File type not allowed"}), 400` if `not allowed_file(f.filename)`.',
    'Replace `saved_name = f.filename` with `saved_name = secure_filename(f.filename)`.',
  ],
  examNote: {
    definition:
      '**Path traversal** is an attack using sequences like `../` in filenames to write or read files outside the intended upload folder.',
    likelyQuestion:
      'List three security checks required when accepting file uploads in Flask.',
    modelAnswer:
      '1) Restrict extensions with an **allowlist**, 2) sanitize filenames using **`secure_filename()`**, and 3) limit file size using `MAX_CONTENT_LENGTH` (and store uploads outside the code folder).',
  },
};
