import type { TicketContent } from '../../../types/curriculum';

export const u3_8: TicketContent = {
  id: 'u3-8',
  unitId: 'u3',
  order: 8,
  title: 'Accept JSON in a POST request',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/api/notices',
  request:
    'Now let the mobile app create notices via JSON! Add `POST /api/notices` that reads `request.get_json(silent=True)`, validates `title`, appends the new notice with a unique `id`, and returns **201 Created**.',
  learn: {
    summary: [
      'Form submissions live in `request.form`, whereas JSON API payloads live in **`request.get_json(silent=True)`**. Using `silent=True` returns `None` instead of crashing if someone sends bad JSON.',
      'When a resource is successfully created by `POST`, REST conventions return HTTP status **201 Created** along with the newly created JSON object.',
    ],
    exampleLabel: 'Example: reading and validating JSON POST body',
    exampleCode: `data = request.get_json(silent=True) or {}
title = str(data.get("title", "")).strip()
if not title:
    return jsonify({"error": "title is required"}), 400
return jsonify(new_item), 201`,
  },
  predict: {
    question: 'Which HTTP status code best represents a successful `POST /api/notices` that **created** a new resource?',
    options: ['200 OK', '201 Created', '204 No Content'],
    correctIndex: 1,
    explanation:
      '**201 Created** specifically signals that the server created a brand-new resource and usually echoes it back in the JSON body.',
  },
  starterCode: `from flask import Flask, request, jsonify

app = Flask(__name__)

NOTICES = [
    {"id": 1, "title": "Welcome to CampusBoard", "category": "General"},
]

@app.route("/api/notices", methods=["GET"])
def list_notices():
    return jsonify(NOTICES)

# TODO: Add POST /api/notices
# - Read JSON body with request.get_json(silent=True) or {}
# - Trim "title"; if empty return jsonify({"error": "title is required"}), 400
# - Append {"id": next_id, "title": title, "category": category} to NOTICES
# - Return jsonify(new_notice), 201
`,
  solutionCode: `from flask import Flask, request, jsonify

app = Flask(__name__)

NOTICES = [
    {"id": 1, "title": "Welcome to CampusBoard", "category": "General"},
]

@app.route("/api/notices", methods=["GET"])
def list_notices():
    return jsonify(NOTICES)

@app.route("/api/notices", methods=["POST"])
def create_notice():
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    category = str(data.get("category", "General")).strip() or "General"
    if not title:
        return jsonify({"error": "title is required"}), 400
    next_id = (max(n["id"] for n in NOTICES) + 1) if NOTICES else 1
    new_notice = {"id": next_id, "title": title, "category": category}
    NOTICES.append(new_notice)
    return jsonify(new_notice), 201
`,
  checkPreviews: [
    { id: 'bad-400', label: 'POST /api/notices with missing title returns 400 JSON error' },
    { id: 'create-201', label: 'Valid JSON POST returns 201 Created with new id' },
    { id: 'listed', label: 'GET /api/notices includes the newly created notice' },
  ],
  checkScript: `
def run_checks(client):
    notices = client.application.view_functions["list_notices"].__globals__["NOTICES"]
    notices[:] = [{"id": 1, "title": "Welcome to CampusBoard", "category": "General"}]

    bad = client.post("/api/notices", json={"title": "   "})
    good = client.post("/api/notices", json={"title": "API Workshop", "category": "Event"})
    created = good.get_json(silent=True)
    listed = client.get("/api/notices").get_json(silent=True) or []

    return [
        {
            "id": "bad-400",
            "label": "POST /api/notices with missing title returns 400 JSON error",
            "passed": bad.status_code == 400 and bad.is_json,
            "detail": f"Got status {bad.status_code}. Return jsonify({{'error': ...}}), 400.",
        },
        {
            "id": "create-201",
            "label": "Valid JSON POST returns 201 Created with new id",
            "passed": good.status_code == 201 and isinstance(created, dict) and created.get("id") == 2 and created.get("title") == "API Workshop",
            "detail": f"Got status {good.status_code}, json={created}.",
        },
        {
            "id": "listed",
            "label": "GET /api/notices includes the newly created notice",
            "passed": any(n.get("title") == "API Workshop" for n in listed),
            "detail": "Append the created dict to NOTICES before returning 201.",
        },
    ]
`,
  hints: [
    'Use `@app.route("/api/notices", methods=["POST"])` and read `data = request.get_json(silent=True) or {}`.',
    'Validate `title = str(data.get("title", "")).strip()`. Return `jsonify({"error": "title is required"}), 400` if empty.',
    'Assign `next_id = max(n["id"] for n in NOTICES) + 1`, append the new dict to `NOTICES`, and return `jsonify(new_notice), 201`.',
  ],
  examNote: {
    definition:
      '`request.get_json()` parses incoming JSON request bodies sent with `Content-Type: application/json`, returning Python dicts or lists.',
    likelyQuestion:
      'Compare `request.form` and `request.get_json()` in Flask.',
    modelAnswer:
      '`request.form` reads HTML `<form>` submissions (`application/x-www-form-urlencoded` or `multipart/form-data`). `request.get_json()` reads raw JSON API bodies (`application/json`).',
  },
};
