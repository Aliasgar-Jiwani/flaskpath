# Build prompt: FlaskPath, a practical web development lab

## 1. Your role
You are a senior product designer and front-end engineer. Build a complete, mobile-first learning website for **Web Development Using Python** (SBCAI2TT203AMI, BCA-AI Semester II, G H Raisoni Skilltech University).

## 2. Goal
Students learn by building. Every concept leads straight to writing, running and checking code in the browser, with nothing to install.

**Product idea:** the student is a junior developer building a college notice board. Each task is a "client ticket" that improves the same app.

## 3. Users
- **Student:** first year, often on a budget Android phone and slow internet, some new to coding.
- **Teacher:** shows tickets on a projector and collects progress reports.

## 4. User stories and acceptance criteria
| As a | I want to | Done when |
|---|---|---|
| Student | know what to do next | Home shows one clear "Continue" button |
| Student | resume my work | Code and progress survive a reload |
| Student | work on my phone | Everything works at 360px with no sideways page scroll |
| Student | get help when stuck | Three hints open one at a time, then a solution |
| Student | understand my mistake | Errors show line number, plain explanation and original message |
| Student | submit my work | I can download a progress report with my name and roll number |
| Student | revise for exams | Each unit has short notes and practice questions |
| Teacher | open any task quickly | Every unit and ticket has its own link |

## 5. Sitemap (hash routing)
- `#/` Home: Continue button, four units shown as a path with progress
- `#/unit/:id` Unit: outcomes and ticket list
- `#/ticket/:id` Ticket workspace
- `#/revise/:id` Exam notes and quiz
- `#/playground` Free coding with a blank Flask app
- `#/progress` Completed tickets and report download
- `#/help` How to use the site, common errors, glossary

## 6. Curriculum
Each unit is 8 teaching hours. Build these tickets.

**Unit I: Web and Python basics**
1. Trace a request between client and server
2. Structure a notice page in HTML
3. Style it with CSS
4. Add a JavaScript button that hides old notices
5. Store notices using Python variables, data types and operators
6. Filter notices with conditions and loops
7. Move logic into functions and a module
8. Meet web frameworks: compare plain HTML with a first Flask response

**Unit II: Flask and front end**
1. First route
2. Dynamic URL
3. Jinja templates and loops
4. Static files
5. Form handling with GET and POST
6. Validation and error messages
7. Responsive layout with Bootstrap
8. Sessions and cookies

**Unit III: Database and API**
1. Create an SQLite table
2. Add and list notices (Create, Read)
3. Edit and delete notices (Update, Delete)
4. ORM basics
5. Sign-up and login with hashed passwords
6. Authorisation: only the admin can delete
7. REST endpoint returning JSON
8. Accept JSON in a POST request

**Unit IV: Security and deployment**
1. Stop script injection
2. Stop SQL injection
3. Custom error pages
4. Debug a broken app
5. Safe file upload
6. Git and GitHub (guided steps)
7. Deploy and paste the live link
8. Demo day: adapt the app to your own idea and get a classmate to test it

Also teach Django and MySQL as short reading pages with comparisons, since the syllabus names them. Practical tickets use Flask and SQLite.

## 7. Ticket structure
1. **Request:** a two-line message from the client
2. **Learn:** concept in under 150 words with one small example
3. **Predict:** one question about output or status code
4. **Code:** starter code with a clear TODO
5. **Result:** browser preview with address bar, console and checks
6. **Help:** three hints, then solution
7. **Exam note:** definition and one likely question

Add a "bug clinic" ticket in each unit. Unit II includes an animation of browser → route → function → template → browser. From Unit III, add the database step.

Every ticket must also work by itself, with starter code that includes the earlier work.

## 8. UX rules
**Mobile (design this first)**
- Ticket tabs at the bottom: Learn, Code, Result
- Run button stays above the on-screen keyboard
- Extra key row: Tab ( ) [ ] { } : ' " = _ < >
- Touch targets at least 44px and body text at least 16px
- Running code switches to Result
- "Next ticket" appears after all checks pass

**Desktop and projector**
- Three panels side by side, resizable
- Presentation mode with larger text

**Everywhere**
- At most two taps from Home to the current ticket
- Clear states for loading, empty, error and success
- Confirm inside the page before resetting code

## 9. Visual design
- Theme: a college notice board and a developer's desk. Unit cards look like pinned notices, used with restraint.
- One accent colour, one readable sans-serif and one code font
- Light and dark modes, WCAG AA contrast
- Motion only to explain something or confirm an action
- Status uses icon and text as well as colour
- Full keyboard use, visible focus, reduced-motion support

## 10. Technical requirements
- React, TypeScript, Vite, hash routing, hosted on GitHub Pages
- CodeMirror 6 editor
- Pyodide (pinned version) in a Web Worker. Load `sqlite3`, and install a pinned Flask version with `micropip`
- Run requests with Flask's test client and show responses in a sandboxed iframe
- Intercept preview links and forms so they go through the test client
- Keep cookies between preview requests so login and sessions work
- Stop code running longer than 10 seconds by restarting the worker
- Hash passwords with Werkzeug using `pbkdf2:sha256`
- localStorage for code and progress, with export and import for changing devices
- Load Python only when needed. Lessons stay readable while it loads
- Lesson content lives in separate data files so a teacher can edit it
- No backend, accounts or tracking

## 11. Assessment
- Checks test behaviour, not exact code wording
- The progress report is self-reported practice, and the site says so. Marks come from the teacher's own lab check or viva.
- Revision quizzes give an explanation after each answer

## 12. Build order
1. Show sitemap, mobile wireframes and colour choices. **Wait for approval.**
2. Build the layout and one complete ticket. Test at 360px and desktop.
3. Finish Unit II, then I, III and IV.
4. Add revision, playground and progress report.

After each step, list what works, what you tested and what is still missing. Do not use placeholder lessons or checks that always pass.

## 13. Final acceptance
- Every ticket's solution passes its checks and its starter code does not
- No sideways page scroll at 360px
- Progress survives reload
- An infinite loop does not freeze the page
- Direct ticket links work on GitHub Pages
