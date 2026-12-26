import type { TicketContent } from '../../../types/curriculum';

export const u1_4: TicketContent = {
  id: 'u1-4',
  unitId: 'u1',
  order: 4,
  title: 'Add a JavaScript button to hide old notices',
  filename: 'index.html',
  language: 'html',
  mode: 'html',
  defaultPath: '/index.html',
  request:
    'Last month’s notices make the board look busy. Complete the short click listener below so tapping **Hide old notices** hides the old cards without reloading the page.',
  learn: {
    summary: [
      '**HTML** builds structure, **CSS** adds style, and **JavaScript** makes the page react to taps and clicks right inside the browser.',
      'We already found the button (`btn`) for you. Just select all `.old` notices with `document.querySelectorAll(".old")` and set `card.hidden = hidden`.',
    ],
    exampleLabel: 'Example: hiding matching cards on click',
    exampleCode: `btn.addEventListener("click", () => {
  document.querySelectorAll(".old").forEach((card) => {
    card.hidden = true;
  });
});`,
  },
  predict: {
    question: 'Does hiding a notice with JavaScript require reloading the web page from the server?',
    options: [
      'Yes, every button click reloads the whole page',
      'No, JavaScript updates the page immediately inside the browser',
      'Only on desktop laptops',
    ],
    correctIndex: 1,
    explanation:
      'JavaScript runs inside your browser, so it can hide, show, or update HTML elements instantly without asking the server to reload the page.',
  },
  starterCode: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>CampusBoard JS</title>
  <style>
    body { font-family: system-ui, sans-serif; background:#f6f3ec; color:#1e2421; padding:16px; margin:0; }
    .notice { background:#fff; border:1px solid #d6cfc0; border-radius:8px; padding:12px; margin-top:10px; }
    .old { opacity: 0.72; border-style: dashed; }
    button { min-height: 44px; padding: 8px 14px; background:#b43418; color:#fff; border:0; border-radius:6px; font-weight:600; cursor:pointer; }
  </style>
</head>
<body>
  <h1>CampusBoard</h1>
  <button id="toggle-old" type="button">Hide old notices</button>

  <article class="notice"><strong>NEW:</strong> Exam timetable published today.</article>
  <article class="notice old"><strong>OLD:</strong> Orientation schedule (August).</article>
  <article class="notice old"><strong>OLD:</strong> Library card pickup (September).</article>

  <script>
    const btn = document.getElementById("toggle-old");
    let hidden = false;

    btn.addEventListener("click", () => {
      hidden = !hidden;
      // TODO 1: Replace [] with document.querySelectorAll(".old")
      const oldCards = [];
      oldCards.forEach((card) => {
        // TODO 2: Uncomment the line below to hide/show each old card
        // card.hidden = hidden;
      });
      btn.textContent = hidden ? "Show old notices" : "Hide old notices";
    });
  </script>
</body>
</html>
`,
  solutionCode: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>CampusBoard JS</title>
  <style>
    body { font-family: system-ui, sans-serif; background:#f6f3ec; color:#1e2421; padding:16px; margin:0; }
    .notice { background:#fff; border:1px solid #d6cfc0; border-radius:8px; padding:12px; margin-top:10px; }
    .old { opacity: 0.72; border-style: dashed; }
    button { min-height: 44px; padding: 8px 14px; background:#b43418; color:#fff; border:0; border-radius:6px; font-weight:600; cursor:pointer; }
  </style>
</head>
<body>
  <h1>CampusBoard</h1>
  <button id="toggle-old" type="button">Hide old notices</button>

  <article class="notice"><strong>NEW:</strong> Exam timetable published today.</article>
  <article class="notice old"><strong>OLD:</strong> Orientation schedule (August).</article>
  <article class="notice old"><strong>OLD:</strong> Library card pickup (September).</article>

  <script>
    const btn = document.getElementById("toggle-old");
    let hidden = false;

    btn.addEventListener("click", () => {
      hidden = !hidden;
      const oldCards = document.querySelectorAll(".old");
      oldCards.forEach((card) => {
        card.hidden = hidden;
      });
      btn.textContent = hidden ? "Show old notices" : "Hide old notices";
    });
  </script>
</body>
</html>
`,
  checkPreviews: [
    { id: 'btn-exists', label: 'Has button #toggle-old and .old notices' },
    { id: 'click-listener', label: 'Uses addEventListener("click", ...)' },
    { id: 'query-old', label: 'Selects all .old notices with querySelectorAll' },
    { id: 'hides-el', label: 'Sets card.hidden = hidden (uncommented)' },
  ],
  checkScript: '',
  htmlChecks: [
    {
      id: 'btn-exists',
      label: 'Has button #toggle-old and .old notices',
      selector: '#toggle-old',
      contains: 'class="notice old"',
      failDetail: 'Keep the #toggle-old button and the .old notice cards.',
    },
    {
      id: 'click-listener',
      label: 'Uses addEventListener("click", ...)',
      regex: 'addEventListener\\s*\\(\\s*["\']click["\']',
      failDetail: 'Keep btn.addEventListener("click", ...).',
    },
    {
      id: 'query-old',
      label: 'Selects all .old notices with querySelectorAll',
      regex: 'const\\s+oldCards\\s*=\\s*document\\.querySelectorAll\\s*\\(\\s*["\']\\.old["\']\\s*\\)',
      failDetail: 'Replace [] with document.querySelectorAll(".old").',
    },
    {
      id: 'hides-el',
      label: 'Sets card.hidden = hidden (uncommented)',
      regex: '(?:^|\\n)\\s*card\\.hidden\\s*=\\s*hidden',
      failDetail: 'Remove the // comment in front of card.hidden = hidden;',
    },
  ],
  hints: [
    'On TODO 1, replace `const oldCards = [];` with `const oldCards = document.querySelectorAll(".old");`.',
    'On TODO 2, remove the two slashes `//` before `card.hidden = hidden;`.',
    'Click **Run**, then tap the **Hide old notices** button inside the preview!',
  ],
  examNote: {
    definition:
      '**JavaScript** is the client-side scripting language that adds interactivity to web pages by updating the **DOM** (Document Object Model) in response to user events.',
    likelyQuestion:
      'State the role of HTML, CSS, and JavaScript in building a simple web page.',
    modelAnswer:
      '**HTML** defines page structure and content, **CSS** controls visual design and responsive layout, and **JavaScript** handles interactive behaviour (clicks, toggling, validation).',
  },
};
