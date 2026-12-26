# Interview Helper

A self-contained interview preparation dashboard for junior software engineering, full-stack, backend, QA automation, data engineering, and programming-heavy data roles.

## Features

- A home page that shows today as a train line: one stop at a time, with how long it takes
- WaniKani lessons and reviews from your own account (unofficial), sent back as you finish them
- Web development lessons that teach, check and quiz each topic on the site, with step-by-step exercises and checks that show what was tried, what it should give and what your code gave (84 lessons: JavaScript, React, HTML and CSS, TypeScript, Python for interviews, SQL, Node, Express, PostgreSQL, login, Prisma, APIs, testing and deployment). React on Monday, Wednesday and Friday, the rest on the other study days
- 60 SQL problems on Saturday, in our own words and with real SQL in the browser: seven skills, from basics to interview level, mixed and hard. They open with progress and come back after 3, 7, 21 and 60 days
- Interview topics on Tuesday, Thursday and Saturday, 63 lessons: how the internet works, the interview itself, databases, operating systems, APIs, object-oriented design, tools, security, system design, computer science and AI basics, with exercises that run
- 18 short Python lessons, one for each algorithm technique, that open before the first problem that needs them
- Solved problems come back after 3, 7, 21 and 60 days, to solve again from memory
- 100 LeetCode-style Python problems in those techniques, with clear inputs, results and rules, named tests, a hint, an answer after two tries, and a link to each one on LeetCode. Harder ones open when you remember the basics, and ones you know drop out
- A Japanese watching guide with a library of shows, videos, podcasts and books
- Sequential web development, CS50P and algorithm study tracks
- A sourced interview-question bank covering software, web, algorithms, SQL, data engineering, testing, system design, and behavioral interviews
- Concise and expanded answers with examples, common traps, question-bank attribution, and technical-reference links
- Browser-based spaced-repetition scheduling with Again, Hard, Good, and Easy ratings
- Custom flashcard creation
- Error log that turns mistakes into future review cards
- Progress stored locally in the browser
- Dark station look
- Responsive single-page design with no build step; integrated study tools load their documented runtimes on demand

## Run locally

Serve the folder with any static web server (required for the local SVG icon sprite).

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Data storage

Schedule progress, flashcard review history, custom cards, and error-log entries are stored in browser `localStorage`. The textbook, notes and progress stay in this browser. Rust code runs through Rust Playground; video embeds and runtime downloads contact their respective services.

A WaniKani token, if you add one, stays in this browser and is only sent to WaniKani. Lessons, notes and WaniKani text come from your account and are cached in this browser until you remove the token. This site is not made by WaniKani, Refold or Migaku.

## Tests

`npm test` runs the unit tests. With the site served on port 8000, `npm run test:station` checks the home page, WaniKani (with a made-up account) and Japanese screens, `npm run test:backlog` checks a made-up account with 523 reviews waiting, `npm run test:web-lessons` and `npm run test:web-gaps` check the web development lessons, `npm run test:topics` checks the interview topics, `npm run test:algorithms` checks the LeetCode-style problems, and `npm run test:browser` checks the coding, math and card tools.

## Hosting

Pushes to `main` deploy through `.github/workflows/pages.yml`.

See DESIGN.md for the approved visual direction and interface validation checklist.

## Integrated study

- The **Discrete math** stop opens the textbook importer until a textbook is added, then your current section.
- Import your own text-based Rosen PDF. The importer checks the title and author, detects numbered sections, and asks you to confirm physical PDF page ranges for your edition. Files are kept in this browser's IndexedDB; clearing site data removes them. Export math progress from Textbook & course. The export excludes the textbook and videos.
- The real 85-video mapping comes from Discrete Mathematics Study Helper release 2.8.12. Watch completion is manual. Reading and exercise completion are shared across groups that revisit a section. The importer uses PDF bookmarks when available, preserves shared boundary pages, and links section exercises, odd-numbered answers and optional chapter material. Unmatched page references can be corrected manually. Practice now extracts individual questions, preserves their native formulas/tables/diagrams, and offers previous/next navigation, per-question drafts and reversible completion. Odd answers are linked to the exact section and exercise number, hidden by default, and remain available in the source PDF for diagrams. Answers are never fabricated or automatically graded.
- Scanned PDFs require OCR before import. The web parser is a browser adaptation with editable boundaries, not the desktop PyMuPDF parser; see THIRD_PARTY.md.
- Scheduled algorithms have original Python exercises and runnable practice tests. Python can use small imported text/CSV/JSON files and supplied stdin lines. They are temporary per run.
- JavaScript runs in a worker. Web development lessons show pages and React components in a sandboxed preview. React, React Router, React Testing Library, Babel and the TypeScript compiler load from jsDelivr at pinned versions with integrity checks, so React and TypeScript lessons need an internet connection. Back-end lessons run on a practice server in the same sandbox (`assets/server-kit.js`). It imitates Node, Express, `pg`, sessions, tokens, Prisma, supertest and Vitest, with SQLite (sql.js, also from jsDelivr) in place of PostgreSQL, so it is not the real thing. Official course checks remain in the linked development environment.
- Rust currently provides four foundation lessons (mutability, functions, borrowing, Option/match) with real compilation via Rust Playground. Running code sends only that code to the public service, as stated beside the button.
- Runtime downloads and YouTube require internet access. Code and notes remain saved if a service fails. Code drafts are private browser storage, not cloud synchronization.

## Checks

```bash
npm install
npm test
npx playwright install chromium
python -m http.server 8000
# In another terminal:
npm run test:browser
```

Browser tests use an isolated profile, a synthetic PDF (no textbook content), and the actual Python/JavaScript/Rust runtimes. They cover completion/reload, stop, PDF rejection/import, reading, exercises, answer links, notes, review cards and desktop/tablet/phone overflow. The Rust test needs its public service to be available. Set TEST_SCREENSHOTS for screenshot output, TEST_URL for an alternate local server, or CHROMIUM_EXECUTABLE_PATH for a locally installed Chromium. No personal textbook is included in tests.

The user-supplied 1,118-page Rosen eighth-edition PDF was checked privately during implementation: 72 numbered sections, section exercise starts and odd-numbered answer references were detected. All mapped video groups matched a section. The copyrighted PDF and its extracted text are excluded from this repository.

To repeat that private integration check with your own copy: `TEST_TEXTBOOK=/absolute/path/to/your/rosen-eighth-edition.pdf npm run test:textbook` while the local server is running.

Exercise extraction was audited privately against the supplied edition: 3,533 numbered questions across 72 section sets, with no missing labels in their numeric sequences. This is a structural audit; representative diagram, table, shared-page, and saved-work cases were also checked visually and in Chromium. Other editions may need manual boundary correction. Run `TEST_TEXTBOOK=/absolute/path/to/your/rosen-eighth-edition.pdf npm run test:exercises` to repeat the private exercise UI checks. Existing imported books are indexed on first practice use; re-import is not necessary.

Watch, Read, Practice and Review share a **Swap sides** control. The material starts on the right; your preference is saved across stages and reloads. Swapping keeps the video/PDF mounted and preserves current form drafts and page selection. On narrow screens the selected order stacks vertically. Choosing a reading stays in the same lesson, finished sections remain listed as read, and any lecture for the section can be rewatched in the material panel without losing your page or notes. Read is limited to the section's own pages until you choose **Browse whole book**. Run `npm run test:math-lessons` to check these flows. Run `npm run test:math-layout` against the local server to check swapping, state preservation and responsive layouts using the synthetic fixture.

- Every exercise has **Stuck on the syntax? Read a lesson**, with links that fit its topic (`assets/help-links.js`). In mixed practice they don't give the technique away.
- Exercises of 44 important lessons come back after two weeks and again after 45 days, or once after 45 days if everything passed right away (`assets/lesson-reviews.js`). They take the place of the day's repeated problem.
- From the third week, a 45-minute **mock interview** takes the place of Saturday's web lesson (`assets/mock-plan.js`, `assets/mock.js`).
- **Backup and restore** is linked under the home page. The file holds all progress, but not the WaniKani token or the textbook (`assets/backup-data.js`). Any new saved key that starts with `interview-helper-` is included on its own; private values must start with `interview-helper-wanikani-`.
- `npm run test:practice-tools` tests these four in a browser. `TEST_PART=1/3` runs only one of its three independent parts.

### Optional even-numbered answer key

In **Textbook & course**, import your original Rosen 8th-edition instructor solution ZIP. The browser verifies the 13 audited chapter PDF fingerprints and matches all 72 sections against the imported textbook’s question numbers before saving. It adds 1,745 even-numbered worked solutions alongside the textbook’s 1,788 odd answers. Answers remain hidden until revealed; native PDF excerpts preserve diagrams and formulas. The ZIP and textbook are never sent to a server or included in the public repository. A failed replacement leaves the existing key intact. Remove the key in the same panel without changing notes or progress. This importer supports the verified original IRG_Ch01–IRG_Ch13 files; other editions or modified PDFs are rejected.

Run `npm run test:solutions` with `TEST_TEXTBOOK` and `TEST_SOLUTION_ZIP` pointing to your own files, plus the browser environment variables used by the other browser tests. Optional `TEST_PDFJS_DIR` serves the same pinned PDF.js build locally during tests.
