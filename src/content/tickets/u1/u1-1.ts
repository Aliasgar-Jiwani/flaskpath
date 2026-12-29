import type { TicketContent } from '../../../types/curriculum';

export const u1_1: TicketContent = {
  id: 'u1-1',
  unitId: 'u1',
  order: 1,
  title: 'How a browser talks to a server',
  filename: 'app.py',
  language: 'python',
  mode: 'python',
  defaultPath: '/',
  request:
    'Welcome! Your first task is simple: fill in the three labels describing what happens when a student opens CampusBoard in their phone browser.',
  learn: {
    summary: [
      'Every website works like a simple conversation between two sides. Your phone browser (the **client**) sends a **request** such as "give me the home page" (`GET /`).',
      'The computer hosting the website (the **server**) sends back a **response** with a short number called a **status code**: `200` means OK (found!), and `404` means Not Found.',
    ],
    exampleLabel: 'Example: describing a simple request & response',
    exampleCode: `client = "Phone Browser"
method = "GET"       # asking to view a page
status_ok = 200      # server says: here it is!
print(client, "sends", method, "-> server replies", status_ok)`,
    flow: {
      includeDatabase: false,
      nodes: ['You', 'Request', 'Server', 'Response', 'Page'],
      captions: [
        '1. Student types the notice board link in their browser (client).',
        '2. Browser sends a simple GET request for `/`.',
        '3. The server receives the request and checks the page.',
        '4. Server builds the reply with status code `200 OK`.',
        '5. Student sees CampusBoard appear on their screen.',
      ],
    },
  },
  predict: {
    question: 'When a page loads successfully in your browser, which status code did the server send?',
    options: ['200 OK', '404 Not Found', '500 Server Error'],
    correctIndex: 0,
    explanation:
      '**200 OK** means everything worked and the server sent back the page. **404** means the page was missing.',
  },
  starterCode: `# Your first Python task — just fill in the 3 blanks below!

# TODO 1: Which HTTP method asks to READ/VIEW a page? (Hint: "GET")
request_method = ""

# TODO 2: What status code means the page was FOUND and loaded OK? (Hint: 200)
success_status = 0

# TODO 3: What status code means the page was NOT FOUND? (Hint: 404)
missing_status = 0

print("Browser sends:", request_method, "/")
print("Server replies when found:", success_status)
print("Server replies when missing:", missing_status)
`,
  solutionCode: `request_method = "GET"
success_status = 200
missing_status = 404

print("Browser sends:", request_method, "/")
print("Server replies when found:", success_status)
print("Server replies when missing:", missing_status)
`,
  checkPreviews: [
    { id: 'method', label: 'request_method is "GET"' },
    { id: 'ok-code', label: 'success_status is 200' },
    { id: 'miss-code', label: 'missing_status is 404' },
    { id: 'printed', label: 'Prints the client–server summary lines' },
  ],
  checkScript: `
def run_checks(ns, stdout):
    method = str(ns.get("request_method", "")).strip().upper()
    ok_code = ns.get("success_status")
    miss_code = ns.get("missing_status")
    return [
        {
            "id": "method",
            "label": 'request_method is "GET"',
            "passed": method == "GET",
            "detail": f'Got {method!r}. Set request_method = "GET".',
        },
        {
            "id": "ok-code",
            "label": "success_status is 200",
            "passed": ok_code == 200,
            "detail": f"Got {ok_code!r}. 200 means OK (page found).",
        },
        {
            "id": "miss-code",
            "label": "missing_status is 404",
            "passed": miss_code == 404,
            "detail": f"Got {miss_code!r}. 404 means Not Found.",
        },
        {
            "id": "printed",
            "label": "Prints the client–server summary lines",
            "passed": "GET" in stdout and "200" in stdout and "404" in stdout,
            "detail": "Keep the three print(...) lines at the bottom.",
        },
    ]
`,
  hints: [
    'On TODO 1, type `"GET"` inside the quotes: `request_method = "GET"`.',
    'On TODO 2, replace `0` with `200` (no quotes needed — it is a number).',
    'On TODO 3, replace `0` with `404` and click **Run**!',
  ],
  examNote: {
    definition:
      'In **client–server architecture**, the **client** (web browser) requests resources over HTTP and the **server** processes the request and returns a status code plus content (HTML, CSS, JS, or data).',
    likelyQuestion:
      'Explain client–server architecture in web development with a neat flow diagram.',
    modelAnswer:
      'Browser (Client) → sends HTTP Request (`GET /`) → Server processes request → returns HTTP Response (`200 OK` + HTML) → Browser displays the page.',
  },
};
