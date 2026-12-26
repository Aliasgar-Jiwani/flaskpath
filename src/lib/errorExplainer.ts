import type { FriendlyError } from '../types/curriculum';

const ERROR_EXPLANATIONS: Array<{ match: RegExp; explain: (m: RegExpMatchArray) => string }> = [
  {
    match: /SyntaxError:\s*expected ':'/i,
    explain: () => 'A colon `:` is missing at the end of a `def`, `if`, `for`, `else`, or `class` line.',
  },
  {
    match: /SyntaxError:\s*unterminated string literal/i,
    explain: () => 'A text string was opened with a quote (`\'` or `"`) but never closed on the same line.',
  },
  {
    match: /SyntaxError/i,
    explain: () =>
      'Python could not understand the structure of this line. Check brackets `( )`, quotes, colons `:`, and commas.',
  },
  {
    match: /IndentationError/i,
    explain: () =>
      'Spaces at the start of this line do not line up. Use 4 spaces inside functions, loops, and `if` blocks.',
  },
  {
    match: /NameError:\s*name '([^']+)' is not defined/i,
    explain: (m) =>
      `Python does not know the name \`${m[1]}\`. Check spelling, letter case, or whether you forgot to import or assign it first.`,
  },
  {
    match: /ModuleNotFoundError:\s*No module named '([^']+)'/i,
    explain: (m) =>
      `The module \`${m[1]}\` could not be found. Check spelling (for example, Flask is imported as lowercase \`flask\`).`,
  },
  {
    match: /ImportError:\s*cannot import name '([^']+)'/i,
    explain: (m) =>
      `\`${m[1]}\` was not found in that module. Remember Python is case-sensitive (for example, \`Flask\` starts with a capital F).`,
  },
  {
    match: /TypeError.*missing \d+ required positional argument/i,
    explain: () =>
      'A function was called with fewer arguments than it expects. Check its parameters inside `( )`.',
  },
  {
    match: /TypeError.*return type must be a string|did not return a valid response/i,
    explain: () =>
      'A Flask route function must return a valid response such as a string, HTML, `render_template(...)`, `jsonify(...)`, or `None` is not allowed.',
  },
  {
    match: /TypeError/i,
    explain: () =>
      'An operation received the wrong type of value (for example, adding a number directly to text without `str()`).',
  },
  {
    match: /AssertionError/i,
    explain: () =>
      'An internal assertion check failed. Compare what your route returns with what the ticket asked for.',
  },
  {
    match: /ValueError/i,
    explain: () =>
      'The value type is right, but its content is invalid (for example, `int("abc")` or a route pattern missing a leading `/`).',
  },
  {
    match: /KeyError:\s*(.+)/i,
    explain: (m) =>
      `The dictionary key ${m[1]} does not exist. Use \`.get()\` or check the spelling of form/JSON field names.`,
  },
  {
    match: /AttributeError/i,
    explain: () =>
      'This object does not have that method or property. Check the variable name and spelling after the dot `.`.',
  },
  {
    match: /ZeroDivisionError/i,
    explain: () => 'Your code tried to divide a number by zero, which is mathematically undefined.',
  },
  {
    match: /TemplateNotFound:\s*(.+)/i,
    explain: (m) =>
      `Flask looked inside the \`templates/\` folder for ${m[1]}, but could not find it. Check the filename spelling.`,
  },
  {
    match: /OperationalError/i,
    explain: () =>
      'SQLite reported a database problem. Check your table name, column names, and SQL punctuation.',
  },
];

export function explainPythonTraceback(traceback: string): FriendlyError {
  const lines = traceback.trim().split('\n');
  const lastLine = [...lines].reverse().find((l) => l.trim().length > 0) ?? 'Unknown error';

  // Prefer the line number from user code (`app.py` or `<user_code>`)
  let line: number | undefined;
  const userMatches = [...traceback.matchAll(/File "(?:app\.py|<user_code>|main\.py)", line (\d+)/g)];
  if (userMatches.length > 0) {
    line = Number(userMatches[userMatches.length - 1][1]);
  } else {
    const anyMatches = [...traceback.matchAll(/line (\d+)/g)];
    if (anyMatches.length > 0) {
      line = Number(anyMatches[anyMatches.length - 1][1]);
    }
  }

  const typeMatch = lastLine.match(/^([A-Za-z_][A-Za-z0-9_]*Error|Exception):/);
  const errorType = typeMatch ? typeMatch[1] : 'RuntimeError';

  let plainExplanation =
    'Something went wrong while running your Python code. Read the original message below and inspect the highlighted line.';

  for (const entry of ERROR_EXPLANATIONS) {
    const match = lastLine.match(entry.match);
    if (match) {
      plainExplanation = entry.explain(match);
      break;
    }
  }

  return {
    line,
    errorType,
    plainExplanation,
    originalMessage: lastLine,
    traceback,
  };
}
