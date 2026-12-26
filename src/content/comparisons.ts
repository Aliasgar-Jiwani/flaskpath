export interface ComparisonPageData {
  slug: 'django' | 'mysql';
  title: string;
  backUnit: 'u1' | 'u3';
  backLabel: string;
  intro: string;
  rows: Array<{ aspect: string; labTool: string; syllabusTool: string }>;
  labLabel: string;
  syllabusLabel: string;
  whenToUse: string[];
  examQuestion: string;
  examAnswer: string;
}

export const COMPARISONS: Record<'django' | 'mysql', ComparisonPageData> = {
  django: {
    slug: 'django',
    title: 'Django vs Flask',
    backUnit: 'u1',
    backLabel: 'Back to Unit I',
    intro:
      'Your syllabus names both **Flask** and **Django**. FlaskPath uses Flask for hands-on lab tickets because it is lightweight, runs cleanly inside your browser, and keeps every HTTP concept visible without magic.',
    labLabel: 'Flask (Used in lab)',
    syllabusLabel: 'Django (Syllabus theory)',
    rows: [
      {
        aspect: 'Philosophy',
        labTool: 'Micro-framework: minimal core, add only what you need',
        syllabusTool: 'Batteries-included: ORM, admin, auth, forms built in',
      },
      {
        aspect: 'Project size',
        labTool: 'Single file (app.py) is enough to start',
        syllabusTool: 'Structured multi-file project (settings, urls, views, models)',
      },
      {
        aspect: 'Database / ORM',
        labTool: 'Choose sqlite3, SQLAlchemy, or anything',
        syllabusTool: 'Built-in Django ORM + automatic migrations',
      },
      {
        aspect: 'Admin dashboard',
        labTool: 'Not included (build or install extension)',
        syllabusTool: 'Auto-generated /admin panel included',
      },
      {
        aspect: 'Best for',
        labTool: 'Learning HTTP, APIs, microservices, prototypes',
        syllabusTool: 'Large team apps, CMS, portals with heavy CRUD',
      },
    ],
    whenToUse: [
      'Pick **Flask** when building small web apps, REST APIs, or learning exactly how routes, templates, and sessions work.',
      'Pick **Django** when you need built-in admin dashboards, user authentication, migrations, and strong team conventions right out of the box.',
    ],
    examQuestion: 'Compare Flask and Django across architecture, built-in features, and ideal use cases.',
    examAnswer:
      'Flask is a minimalist micro-framework offering flexibility with explicit code (great for APIs and learning), while Django is a full-stack "batteries-included" framework featuring a built-in ORM, admin interface, migrations, and MTV (Model–Template–View) structure suited for large applications.',
  },
  mysql: {
    slug: 'mysql',
    title: 'MySQL vs SQLite',
    backUnit: 'u3',
    backLabel: 'Back to Unit III',
    intro:
      'Your syllabus introduces relational databases including **MySQL**. Practical tickets here use **SQLite** because Python ships with `sqlite3` and requires zero separate database server setup.',
    labLabel: 'SQLite (Used in lab)',
    syllabusLabel: 'MySQL (Syllabus theory)',
    rows: [
      {
        aspect: 'Architecture',
        labTool: 'Serverless: single local file (.db)',
        syllabusTool: 'Client–server: dedicated database server process',
      },
      {
        aspect: 'Setup',
        labTool: 'Zero install — built into Python (`import sqlite3`)',
        syllabusTool: 'Requires installing server, users, ports, and connector',
      },
      {
        aspect: 'Concurrency',
        labTool: 'Great for reads; one writer at a time',
        syllabusTool: 'Handles many simultaneous readers and writers',
      },
      {
        aspect: 'Parameter placeholder',
        labTool: '`?` (e.g., `WHERE id = ?`)',
        syllabusTool: '`%s` (e.g., `WHERE id = %s`)',
      },
      {
        aspect: 'Best for',
        labTool: 'Mobile apps, prototypes, learning SQL, small sites',
        syllabusTool: 'Multi-user production web apps and college ERPs',
      },
    ],
    whenToUse: [
      'Your SQL skills (`CREATE TABLE`, `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `WHERE`, `JOIN`) transfer almost **word for word** between SQLite and MySQL.',
      'Start projects in **SQLite** for speed, then move to **MySQL** or PostgreSQL when multiple users write heavily at the same time.',
    ],
    examQuestion: 'Compare SQLite and MySQL and explain how parameterised queries differ syntactically in Python.',
    examAnswer:
      'SQLite is an embedded, serverless single-file database ideal for learning and small apps, whereas MySQL is a client–server RDBMS built for concurrent multi-user traffic. In Python, SQLite uses `?` placeholders while MySQL connectors typically use `%s`.',
  },
};
