/** Text for the Help page. Edit it here; `code` and **bold** are supported. */

export const HOW_IT_WORKS: string[] = [
  'Read the request, then the short lesson. Answer the question before you code.',
  'Open **Code** and finish the lines marked `TODO`. On a phone, the row of symbols above Run saves switching keyboards.',
  'Press **Run**. The first Python run needs internet to download Python. HTML tickets run straight away.',
  'Read the checks. Each failed check tells you what to fix. When all of them pass, the notice is pinned to your board.',
  'Stuck? Open **Hints**. There are three, and the solution opens after the third.',
  'Code that runs for more than 10 seconds is stopped for you, so an endless loop cannot freeze your phone.',
];

export const COMMON_ERRORS: Array<{ name: string; fix: string }> = [
  { name: '404 Not Found', fix: 'No `@app.route(...)` matches the address you opened. Compare the two letter by letter.' },
  { name: '405 Method Not Allowed', fix: 'The route exists but does not accept a form. Add `methods=["GET", "POST"]`.' },
  { name: '500 Internal Server Error', fix: 'Your function crashed. Open Console to see the line that failed.' },
  { name: 'SyntaxError', fix: 'A colon `:`, quote, bracket or comma is missing, often on the line above the one shown.' },
  { name: 'IndentationError', fix: 'Lines inside `def`, `if` or `for` must line up. Use 4 spaces.' },
  { name: 'NameError', fix: 'The name is spelt differently somewhere, or was never imported. Capital letters matter.' },
  { name: 'TemplateNotFound', fix: 'The file name in `render_template(...)` does not match a file in `templates/`.' },
  { name: 'KeyError', fix: 'That key is not in the dictionary or form. Use `.get("name")` or check the spelling.' },
];

export const GLOSSARY: Array<{ term: string; meaning: string }> = [
  { term: 'API', meaning: 'A set of addresses that return data, usually JSON, for other programs to use.' },
  { term: 'Authentication', meaning: 'Checking who someone is, for example with a password.' },
  { term: 'Authorisation', meaning: 'Checking what that person is allowed to do, such as deleting a notice.' },
  { term: 'Client', meaning: 'The side that asks. In most tickets this is the browser.' },
  { term: 'Cookie', meaning: 'A small piece of text the browser stores and sends back with each request.' },
  { term: 'CRUD', meaning: 'Create, Read, Update and Delete: the four basic things you do with stored data.' },
  { term: 'Framework', meaning: 'Ready-made code that handles the common parts of a web app, such as Flask or Django.' },
  { term: 'Hash', meaning: 'A one-way scramble of a password. It can be checked but not turned back into the password.' },
  { term: 'JSON', meaning: 'Text that holds data as names and values, for example `{"title": "Exam"}`.' },
  { term: 'ORM', meaning: 'A layer that lets you work with database rows as Python objects.' },
  { term: 'Request', meaning: 'The message a browser sends to a server. `GET` reads a page and `POST` sends data.' },
  { term: 'Response', meaning: 'What the server sends back: a status code and the content.' },
  { term: 'Route', meaning: 'The link between an address such as `/about` and the Python function that answers it.' },
  { term: 'Session', meaning: 'Information Flask remembers about one visitor between pages.' },
  { term: 'SQL injection', meaning: 'An attack that slips database commands into a form. Using `?` placeholders stops it.' },
  { term: 'Template', meaning: 'An HTML file with gaps that Python fills in before the page is sent.' },
  { term: 'XSS', meaning: 'An attack that gets a page to run someone else’s script. Escaping text stops it.' },
];
