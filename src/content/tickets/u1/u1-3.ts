import type { TicketContent } from '../../../types/curriculum';

export const u1_3: TicketContent = {
  id: 'u1-3',
  unitId: 'u1',
  order: 3,
  title: 'Style it with CSS',
  filename: 'index.html',
  language: 'html',
  mode: 'html',
  defaultPath: '/index.html',
  request:
    'The plain HTML looks raw on phones. Add CSS rules inside `<style>` so CampusBoard gets a warm paper background, white bordered `.notice` cards, spacing, and a bold accent border.',
  learn: {
    summary: [
      '**CSS** controls layout, spacing, and colours using **selectors** (like `body` or `.notice`) and **declarations** (`padding: 14px;`).',
      'Always set `box-sizing: border-box;` so padding stays inside a box’s width and never pushes cards sideways on a 360px phone screen.',
    ],
    exampleLabel: 'Example: notice card CSS rule',
    exampleCode: `.notice {
  background: #ffffff;
  border-left: 4px solid #b43418;
  border-radius: 8px;
  padding: 14px;
}`,
  },
  predict: {
    question: 'In CSS, which selector targets `<article class="notice">`?',
    options: ['#notice', '.notice', 'notice'],
    correctIndex: 1,
    explanation:
      'A dot (`.notice`) selects a **class** attribute. `#notice` selects an **id**, and `notice` selects a tag name.',
  },
  starterCode: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>CampusBoard Styled</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: system-ui, sans-serif;
      margin: 0;
      padding: 16px;
      /* TODO 1: Set background: #f6f3ec; and color: #1e2421; */
    }
    /* TODO 2: Style .notice cards with background, padding,
       border-radius, margin-bottom, and a left accent border. */
  </style>
</head>
<body>
  <header><h1>CampusBoard</h1></header>
  <main>
    <article class="notice">
      <h2>Exam Timetable</h2>
      <p>Mid-sem exams begin Monday at 10:00 AM.</p>
    </article>
    <article class="notice">
      <h2>Lab Hours</h2>
      <p>Open until 5:00 PM for Python practice.</p>
    </article>
  </main>
</body>
</html>
`,
  solutionCode: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>CampusBoard Styled</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: system-ui, sans-serif;
      margin: 0;
      padding: 16px;
      background: #f6f3ec;
      color: #1e2421;
    }
    h1 { color: #b43418; margin: 0 0 14px; }
    .notice {
      background: #ffffff;
      border: 1px solid #d6cfc0;
      border-left: 4px solid #b43418;
      border-radius: 8px;
      padding: 14px;
      margin-bottom: 12px;
    }
    .notice h2 { margin: 0 0 6px; font-size: 18px; }
    .notice p { margin: 0; color: #525852; }
  </style>
</head>
<body>
  <header><h1>CampusBoard</h1></header>
  <main>
    <article class="notice">
      <h2>Exam Timetable</h2>
      <p>Mid-sem exams begin Monday at 10:00 AM.</p>
    </article>
    <article class="notice">
      <h2>Lab Hours</h2>
      <p>Open until 5:00 PM for Python practice.</p>
    </article>
  </main>
</body>
</html>
`,
  checkPreviews: [
    { id: 'body-bg', label: 'Sets a page background colour on body' },
    { id: 'card-rule', label: 'Defines a .notice CSS class rule' },
    { id: 'card-padding', label: 'Adds padding and border-radius to cards' },
    { id: 'accent-border', label: 'Adds a left border accent to .notice' },
  ],
  checkScript: '',
  htmlChecks: [
    {
      id: 'body-bg',
      label: 'Sets a page background colour on body',
      regex: 'body\\s*\\{[^}]*background(-color)?\\s*:',
      failDetail: 'Add background: #f6f3ec; inside the body { ... } CSS rule.',
    },
    {
      id: 'card-rule',
      label: 'Defines a .notice CSS class rule',
      regex: '\\.notice\\s*\\{[^}]+\\}',
      failDetail: 'Write a .notice { ... } rule inside <style>.',
    },
    {
      id: 'card-padding',
      label: 'Adds padding and border-radius to cards',
      regex: '\\.notice\\s*\\{[^}]*padding\\s*:[^}]*border-radius\\s*:|\\.notice\\s*\\{[^}]*border-radius\\s*:[^}]*padding\\s*:',
      failDetail: 'Include both padding and border-radius inside .notice { ... }.',
    },
    {
      id: 'accent-border',
      label: 'Adds a left border accent to .notice',
      regex: '\\.notice\\s*\\{[^}]*border-left\\s*:',
      failDetail: 'Add border-left: 4px solid #b43418; inside .notice { ... }.',
    },
  ],
  hints: [
    'Inside `body { ... }`, add `background: #f6f3ec;` and `color: #1e2421;`.',
    'Create a `.notice { ... }` rule right below `body`.',
    'Inside `.notice`, set `background: #ffffff;`, `padding: 14px;`, `border-radius: 8px;`, and `border-left: 4px solid #b43418;`.',
  ],
  examNote: {
    definition:
      'The **CSS Box Model** wraps every HTML element in four layers from inside out: **content**, **padding**, **border**, and **margin**.',
    likelyQuestion:
      'Why is `box-sizing: border-box;` recommended in responsive layouts?',
    modelAnswer:
      'With `border-box`, padding and borders are included inside the declared `width`, making responsive columns and mobile cards predictable without accidental overflow.',
  },
};
