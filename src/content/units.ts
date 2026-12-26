import type { UnitDefinition } from '../types/curriculum';

export const UNITS: UnitDefinition[] = [
  {
    id: 'u1',
    roman: 'Unit I',
    title: 'Introduction to Web Development and Python Basics',
    shortTitle: 'Web & Python basics',
    hours: 8,
    description:
      'Learn how browsers talk to servers, build your first notice page with HTML/CSS/JS, set up Python, and practice core Python basics before meeting Flask in Unit II.',
    outcomes: [
      'Understand web technologies and client–server architecture (CO1).',
      'Create and style a simple notice page using HTML, CSS, and JavaScript basics.',
      'Set up Python and use variables, data types, operators, control statements, functions, and modules.',
      'Explain what web frameworks (Flask and Django) are and why developers use them.',
    ],
    compareLink: {
      slug: 'django',
      label: 'Read: Django vs Flask',
    },
    tickets: [
      { id: 'u1-1', unitId: 'u1', order: 1, title: 'How a browser talks to a server' },
      { id: 'u1-2', unitId: 'u1', order: 2, title: 'Build a notice page in HTML' },
      { id: 'u1-3', unitId: 'u1', order: 3, title: 'Style the notice page with CSS' },
      { id: 'u1-4', unitId: 'u1', order: 4, title: 'Add a JavaScript button to hide old notices' },
      { id: 'u1-5', unitId: 'u1', order: 5, title: 'Python setup, variables, types & operators' },
      { id: 'u1-6', unitId: 'u1', order: 6, title: 'Filter notices with if and for loops', isBugClinic: true },
      { id: 'u1-7', unitId: 'u1', order: 7, title: 'Functions and modules' },
      { id: 'u1-8', unitId: 'u1', order: 8, title: 'Meet web frameworks: static HTML vs dynamic Python' },
    ],
  },
  {
    id: 'u2',
    roman: 'Unit II',
    title: 'Python Web Frameworks and Front-End Integration',
    shortTitle: 'Flask & front end',
    hours: 8,
    description:
      'Meet Flask for the first time and turn your notice board into a dynamic web app with routes, Jinja templates, static files, forms, Bootstrap, and sessions.',
    outcomes: [
      'Create basic Flask web applications with routing and URL mapping (CO2).',
      'Render HTML pages using Jinja templates and serve static CSS/JS files.',
      'Handle GET/POST forms with server-side validation and error messages.',
      'Integrate Bootstrap responsive layouts and manage sessions and cookies.',
    ],
    tickets: [
      { id: 'u2-1', unitId: 'u2', order: 1, title: 'First Flask app & route' },
      { id: 'u2-2', unitId: 'u2', order: 2, title: 'Dynamic URL' },
      { id: 'u2-3', unitId: 'u2', order: 3, title: 'Jinja templates and loops' },
      { id: 'u2-4', unitId: 'u2', order: 4, title: 'Static files' },
      { id: 'u2-5', unitId: 'u2', order: 5, title: 'Form handling with GET and POST' },
      { id: 'u2-6', unitId: 'u2', order: 6, title: 'Validation and error messages', isBugClinic: true },
      { id: 'u2-7', unitId: 'u2', order: 7, title: 'Responsive layout with Bootstrap' },
      { id: 'u2-8', unitId: 'u2', order: 8, title: 'Sessions and cookies' },
    ],
  },
  {
    id: 'u3',
    roman: 'Unit III',
    title: 'Database Connectivity and Dynamic Web Applications',
    shortTitle: 'Database & API',
    hours: 8,
    description:
      'Connect your Flask app to SQLite, run CRUD queries, explore ORM basics, add hashed-password login and admin authorisation, and build JSON REST APIs.',
    outcomes: [
      'Connect Python/Flask to a relational database (SQLite; compared with MySQL) (CO3).',
      'Perform Create, Read, Update, and Delete (CRUD) operations safely.',
      'Understand ORM basics, authentication (password hashing), and authorisation.',
      'Build REST API endpoints that return and accept JSON.',
    ],
    compareLink: {
      slug: 'mysql',
      label: 'Read: MySQL vs SQLite',
    },
    tickets: [
      { id: 'u3-1', unitId: 'u3', order: 1, title: 'Create an SQLite table' },
      { id: 'u3-2', unitId: 'u3', order: 2, title: 'Add and list notices (Create, Read)' },
      { id: 'u3-3', unitId: 'u3', order: 3, title: 'Edit and delete notices (Update, Delete)', isBugClinic: true },
      { id: 'u3-4', unitId: 'u3', order: 4, title: 'ORM basics' },
      { id: 'u3-5', unitId: 'u3', order: 5, title: 'Sign-up and login with hashed passwords' },
      { id: 'u3-6', unitId: 'u3', order: 6, title: 'Authorisation: only the admin can delete' },
      { id: 'u3-7', unitId: 'u3', order: 7, title: 'REST endpoint returning JSON' },
      { id: 'u3-8', unitId: 'u3', order: 8, title: 'Accept JSON in a POST request' },
    ],
  },
  {
    id: 'u4',
    roman: 'Unit IV',
    title: 'Advanced Web Development and Deployment',
    shortTitle: 'Security & deploy',
    hours: 8,
    description:
      'Protect your app from XSS and SQL injection, add error handling and safe file uploads, push to GitHub, learn hosting basics, and present your mini project.',
    outcomes: [
      'Defend web applications against XSS, SQL injection, and unsafe uploads (CO4).',
      'Implement custom error pages and debug broken Flask applications.',
      'Use Git and GitHub and understand cloud hosting/deployment with Gunicorn.',
      'Adapt and peer-test a complete mini project for demo day.',
    ],
    tickets: [
      { id: 'u4-1', unitId: 'u4', order: 1, title: 'Stop script injection (XSS)' },
      { id: 'u4-2', unitId: 'u4', order: 2, title: 'Stop SQL injection' },
      { id: 'u4-3', unitId: 'u4', order: 3, title: 'Custom error pages' },
      { id: 'u4-4', unitId: 'u4', order: 4, title: 'Debug a broken app', isBugClinic: true },
      { id: 'u4-5', unitId: 'u4', order: 5, title: 'Safe file upload' },
      { id: 'u4-6', unitId: 'u4', order: 6, title: 'Git and GitHub (guided steps)' },
      { id: 'u4-7', unitId: 'u4', order: 7, title: 'Hosting, deploy & live link' },
      { id: 'u4-8', unitId: 'u4', order: 8, title: 'Mini project: adapt & peer-test your app' },
    ],
  },
];

export const ALL_TICKET_STUBS = UNITS.flatMap((u) => u.tickets);

export function getUnitById(id: string): UnitDefinition | undefined {
  return UNITS.find((u) => u.id === id);
}
