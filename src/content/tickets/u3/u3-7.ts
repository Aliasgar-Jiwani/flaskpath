import type { TicketContent } from '../../../types/curriculum';

export const u3_7: TicketContent = {
  id: 'u3-7',
  unitId: 'u3',
  order: 7,
  title: 'REST endpoint returning JSON',
  filename: 'app.py',
  language: 'python',
  mode: 'flask',
  defaultPath: '/api/notices',
  request:
    'A mobile app team wants to read CampusBoard notices as structured data instead of HTML. Add `GET /api/notices` returning JSON with `jsonify` and `GET /api/notices/<int:notice_id>` returning one notice or JSON `404`.',
  learn: {
    summary: [
      'A **REST API** exchanges machine-readable **JSON** instead of HTML pages. In Flask, call `jsonify(data)` so Python dicts/lists serialize cleanly with the header `Content-Type: application/json`.',
      'Always return consistent JSON error objects with matching status codes, like `return jsonify({"error": "Not found"}), 404`.',
    ],
    exampleLabel: 'Example: Flask JSON API route',
    exampleCode: `from flask import jsonify

@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "count": len(NOTICES)})`,
    flow: {
      includeDatabase: true,
      captions: [
        '1. Mobile app sends `GET /api/notices`.',
        '2. Flask matches `/api/notices`.',
        '3. Route function reads the notice list/database.',
        '4. `jsonify()` converts Python dicts into JSON text.',
        '5. Response header is set to `application/json`.',
        '6. Client parses the JSON data directly.',
      ],
    },
  },
  predict: {
    question: 'What `Content-Type` header does Flask attach when you return `jsonify(NOTICES)`?',
    options: ['text/html', 'application/json', 'text/plain'],
    correctIndex: 1,
    explanation:
      '`jsonify()` serializes Python data and sets `Content-Type: application/json` so mobile/frontend clients know to parse it as JSON.',
  },
  starterCode: `from flask import Flask, jsonify

app = Flask(__name__)

NOTICES = [
    {"id": 1, "title": "Mid-Sem Timetable", "category": "Exam"},
    {"id": 2, "title": "Python Lab Extra Session", "category": "Lab"},
]

@app.route("/")
def home():
    return "<p>Try <a href='/api/notices'>/api/notices</a> or <a href='/api/notices/1'>/api/notices/1</a></p>"

# TODO 1: Add GET /api/notices returning jsonify(NOTICES)


# TODO 2: Add GET /api/notices/<int:notice_id>
# Return the matching notice dict with jsonify(notice), or (jsonify({"error": "Notice not found"}), 404)
`,
  solutionCode: `from flask import Flask, jsonify

app = Flask(__name__)

NOTICES = [
    {"id": 1, "title": "Mid-Sem Timetable", "category": "Exam"},
    {"id": 2, "title": "Python Lab Extra Session", "category": "Lab"},
]

@app.route("/")
def home():
    return "<p>Try <a href='/api/notices'>/api/notices</a> or <a href='/api/notices/1'>/api/notices/1</a></p>"

@app.route("/api/notices")
def api_notices():
    return jsonify(NOTICES)

@app.route("/api/notices/<int:notice_id>")
def api_notice_detail(notice_id):
    for n in NOTICES:
        if n["id"] == notice_id:
            return jsonify(n)
    return jsonify({"error": "Notice not found"}), 404
`,
  checkPreviews: [
    { id: 'list-json', label: 'GET /api/notices returns 200 application/json list' },
    { id: 'detail-ok', label: 'GET /api/notices/1 returns notice #1 JSON' },
    { id: 'detail-404', label: 'GET /api/notices/99 returns JSON 404 error' },
  ],
  checkScript: `
def run_checks(client):
    r_list = client.get("/api/notices")
    list_data = r_list.get_json(silent=True)
    r_one = client.get("/api/notices/1")
    one_data = r_one.get_json(silent=True)
    r_miss = client.get("/api/notices/99")
    miss_data = r_miss.get_json(silent=True)

    return [
        {
            "id": "list-json",
            "label": "GET /api/notices returns 200 application/json list",
            "passed": r_list.status_code == 200 and r_list.is_json and isinstance(list_data, list) and len(list_data) == 2,
            "detail": f"Status {r_list.status_code}, is_json={r_list.is_json}.",
        },
        {
            "id": "detail-ok",
            "label": "GET /api/notices/1 returns notice #1 JSON",
            "passed": r_one.status_code == 200 and isinstance(one_data, dict) and one_data.get("id") == 1,
            "detail": f"Status {r_one.status_code}, json={one_data}.",
        },
        {
            "id": "detail-404",
            "label": "GET /api/notices/99 returns JSON 404 error",
            "passed": r_miss.status_code == 404 and isinstance(miss_data, dict) and "error" in miss_data,
            "detail": f"Status {r_miss.status_code}, json={miss_data}.",
        },
    ]
`,
  hints: [
    'Write `@app.route("/api/notices")` returning `jsonify(NOTICES)`.',
    'For the single notice route, loop through `NOTICES` and return `jsonify(n)` when `n["id"] == notice_id`.',
    'After the loop, return `jsonify({"error": "Notice not found"}), 404`.',
  ],
  examNote: {
    definition:
      '**REST (Representational State Transfer)** is an API architecture that exposes resources via URLs and uses HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`) with JSON payloads.',
    likelyQuestion:
      'What does `jsonify()` do in Flask compared to returning a plain string?',
    modelAnswer:
      '`jsonify()` converts Python dictionaries and lists into valid JSON, sets `Content-Type: application/json`, and returns a proper Flask `Response` object.',
  },
};
