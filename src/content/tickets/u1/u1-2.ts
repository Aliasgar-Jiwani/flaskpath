import type { TicketContent } from '../../../types/curriculum';

export const u1_2: TicketContent = {
  id: 'u1-2',
  unitId: 'u1',
  order: 2,
  title: 'Structure a notice page in HTML',
  filename: 'index.html',
  language: 'html',
  mode: 'html',
  defaultPath: '/index.html',
  request:
    'The college notice board needs a clean, accessible HTML structure before styling. Build a header, main section, and at least two `<article>` notices inside `index.html`.',
  learn: {
    summary: [
      '**Semantic HTML** describes *what* content means — `<header>`, `<main>`, `<article>`, `<h1>`, `<h2>`, and `<p>` help screen readers, search engines, and mobile browsers understand your page.',
      'Use exactly one `<h1>` for the page title (`CampusBoard`), and wrap each notice inside an `<article>` tag with a heading and short paragraph.',
    ],
    exampleLabel: 'Example: semantic notice card',
    exampleCode: `<main>
  <article>
    <h2>Exam Timetable</h2>
    <p>Starts 12 May in Block A.</p>
  </article>
</main>`,
  },
  predict: {
    question: 'Which HTML element best wraps a single self-contained college notice?',
    options: ['<div>', '<article>', '<span>'],
    correctIndex: 1,
    explanation:
      '`<article>` is the semantic element for a self-contained item such as a notice, announcement, or blog post.',
  },
  starterCode: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>CampusBoard</title>
</head>
<body>
  <!-- TODO: Wrap the page title "CampusBoard" inside <header><h1>...</h1></header> -->

  <!-- TODO: Add <main> containing at least 2 <article> notice cards,
       each with an <h2> title and a <p> description. -->

</body>
</html>
`,
  solutionCode: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>CampusBoard</title>
</head>
<body>
  <header>
    <h1>CampusBoard</h1>
    <p>BCA-AI Semester II Notice Board</p>
  </header>

  <main>
    <article>
      <h2>Mid-Sem Exam Timetable</h2>
      <p>Examinations begin on 15 May. Check Room 304 seating charts.</p>
    </article>

    <article>
      <h2>Python Lab Submission</h2>
      <p>Upload your GitHub repository link before Friday at 5:00 PM.</p>
    </article>
  </main>

  <footer>
    <p>G H Raisoni Skilltech University</p>
  </footer>
</body>
</html>
`,
  checkPreviews: [
    { id: 'header-h1', label: 'Uses <header> and <h1> with "CampusBoard"' },
    { id: 'main', label: 'Contains a <main> landmark' },
    { id: 'articles', label: 'Contains at least 2 <article> notices' },
    { id: 'article-content', label: 'Each notice uses <h2> and <p> tags' },
  ],
  checkScript: '',
  htmlChecks: [
    {
      id: 'header-h1',
      label: 'Uses <header> and <h1> with "CampusBoard"',
      selector: 'header h1',
      contains: 'campusboard',
      failDetail: 'Add <header><h1>CampusBoard</h1></header> inside <body>.',
    },
    {
      id: 'main',
      label: 'Contains a <main> landmark',
      selector: 'main',
      failDetail: 'Wrap your notices inside a <main>...</main> element.',
    },
    {
      id: 'articles',
      label: 'Contains at least 2 <article> notices',
      selector: 'main article',
      minCount: 2,
      failDetail: 'Add at least two <article> elements inside <main>.',
    },
    {
      id: 'article-content',
      label: 'Each notice uses <h2> and <p> tags',
      selector: 'article h2',
      minCount: 2,
      contains: '<p>',
      failDetail: 'Give each <article> an <h2> heading and a <p> description.',
    },
  ],
  hints: [
    'Start inside `<body>` with `<header><h1>CampusBoard</h1></header>`.',
    'Below `<header>`, add `<main> ... </main>` to hold all notices.',
    'Inside `<main>`, create two `<article>` blocks, each containing an `<h2>` title and a `<p>` sentence.',
  ],
  examNote: {
    definition:
      '**Semantic HTML** uses meaningful tags (`<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`) to convey document structure rather than purely visual styling.',
    likelyQuestion:
      'Give two advantages of using semantic HTML tags like `<article>` and `<main>` instead of only `<div>`.',
    modelAnswer:
      'They improve accessibility for screen readers (landmarks/navigation) and make the code easier to read, maintain, and index by search engines.',
  },
};
