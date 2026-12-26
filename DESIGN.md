# Dark station look

The owner chose this look: a day is a train line, and each task is a stop on it. The home page shows one stop at a time, how long it takes, and what comes next. White pages were rejected as too bright, and the older green console look as looking machine-made.

- Home: a platform sign (name, Japanese name, coloured band, next stop), then what to do, a time breakdown only where the lesson really has one, Start and Not today, then the line of stops. There is no menu of extras; a stop may carry one link to its own settings or library. A review backlog is capped by a daily amount. No sidebar, no counters, no streaks.
- Colours: background #1d1e20, raised areas #292b2e, text #e4e4e0, quiet text #b0b3b7, lines #484b50. Algorithms, Python and web #3a9d70, math #f0b400, cards #4a90c2, Japanese #e5482d, WaniKani #d81b84. Main buttons are light with dark text.
- BIZ UDPGothic, 18px body, 36px page titles, Consolas or Menlo for code, because the Japanese font draws straight quotes as curly ones. Nothing below 15px. 8px corners, no shadows, gradients or glow.
- Stops, titles and minutes come from the existing schedule and saved progress. Never insert mock curriculum or invented numbers. WaniKani times are estimates until 50 answers have been timed.
- Preserve existing localStorage keys and curriculum order. Completion survives reload. Sunday is a rest day: no lessons, and WaniKani, cards and watching are there only if wanted.
- On phones the line runs down the page and columns stack. Maintain keyboard focus, labels, 44px controls and reduced motion support.

Implementation: index.html owns the curriculum and older screens; assets/home.js draws the home page; assets/site.css holds shared styles, assets/study.css the lesson workspaces and assets/station.css the station look. Check desktop, tablet and 320 to 390px phone widths, lesson completion/reload, review rating, saved data, empty states and all secondary views before shipping.

## Work screens

The owner chose "layout B" from mockups, because a long task beside a small editor felt disjointed. assets/desk.js draws the frame for every screen where code or a story is written; use it for new ones.

- The question lies across the top, in columns, and takes at most 42% of the height. Below it, the work and its result are two equal halves. The frame fills the window, and only the text inside a panel scrolls.
- Hints, help links, words, answers and notes are tabs that change the top panel. They never make the page longer. Hints and help links are left out of the mock interview.
- "Explain it" appears in the result panel after the checks pass, not before.
- Learn and Say it are two panels of the same height. Cards show only the card; adding one is behind a link. Math has working and material at the same height, with lists folded.
- Up to 900px wide, everything stacks and the page scrolls normally. `test:practice-tools` checks the equal halves and that the frame fits.

## WaniKani

The learner's own account, through the public API. assets/wanikani-core.js has the answer rules, assets/wanikani-api.js the connection, assets/wanikani.js the screens, and assets/wanikani-sample.js a made-up account for trying the screens and for tests.

- The token has its own localStorage key, is only sent to api.wanikani.com, is left out of every download, and can be removed. WaniKani content is kept in this browser's IndexedDB only and is deleted with the token.
- Today's reviews come in one run, 100 unless the learner changes it, with ten items open at a time. Lessons are ten a day, in the account's own group size. An item is sent once every part is right. Lessons start on the account after their quiz and are never sent as reviews.
- A review can't be taken back. Answers are saved before sending; after an unclear failure, the account is checked before anything is sent again.
- The wrong kind of answer (meaning for reading, or another real reading) warns without counting as a mistake.
- Mnemonics are split into text and highlights, never inserted as HTML. Show everything the API gives: explanations, hints, readings, sentences, audio, parts, related items, synonyms and notes.
- Unofficial: our own layout and code, no WaniKani logo, characters, pictures or copied text in this repository.

## Japanese watching

Time splits follow Refold's published advice in our own words, with a link. Migaku only runs in Chrome, so the site gives a link to copy and a short guide; the learner watches there and logs how it went. Podcasts stream from their own feed and are never copied.

## Lessons

Every lesson must match its own topic. Never fall back to a generic editor or a stock question; if a lesson isn't written, say so. A lesson has three parts, each with a Japanese label: Learn (short steps, each ending in a question), Write it (one exercise with checks, a hint, and an answer after two tries), and Say it (one interview question with a sample answer that can become a card). Page previews are dark too. An exercise starts with one sentence about the goal, then numbered steps, then an example of it working. Name every function, property and exact text it must have. Each check shows what we ran, what it should give and what the code gave, and the first one that fails opens by itself. Never answer with only "not yet". Outside pages are optional reading. Write everything in our own words. Tests run every example and exercise.

Each algorithm technique has one lesson in the same Learn, Write it, Say it format. It opens before the technique's first problem, and "I know this" skips it for good. Interview topics are their own stop and take their time from web development, so no day gets longer. When someone writes about themselves, check only simple things such as length, and say so. LeetCode problems have a stage: 1 basics, 2 interview level, 3 mixed (never name the technique), 4 hard. practice-path.js opens later stages by what is still remembered, and problem-reviews.js retires a problem after 60 days. To add one, append it to algorithm-problems-more.js with its stage. A solved problem returns for review with an empty editor, one a day at most, on the Code and math cards stop. Lessons assume JavaScript syntax is known: explain terms, reasons and tricky details, and list the terms under "Words to know". In testing lessons, the site breaks the component to see whether the learner's tests notice. LeetCode-style problems follow a fixed order: goal, what you get, what to return, rules, example with the reason. They are a core part of the site. The wording, tests and answers are ours; link to LeetCode, never copy its text.

## Integrated learning workspaces

The approved lesson mockups extend the same shell. The home page remains the single entry point, and the math stop opens the textbook importer until one is added. Math is added to study days after PDF import; Rust foundations can be toggled for Mon/Wed/Fri. Both add their actual minutes. Sunday stays a rest day.

Math uses Watch / Read / Practice / Review, with consecutive playlist groups and shared numbered-section progress. Learners import their own Rosen PDF into IndexedDB; no book is committed or uploaded. Title/author verification precedes editable page-boundary confirmation. Missing exercise/answer pages are explicitly unavailable until linked. No answers are generated. Introduction videos have no textbook work; uncovered sections remain reading-only units. Local videos override YouTube playback and are saved privately.

Coding has a task column, editable code, tests/output, and reasoning. Python and JavaScript run in opaque-origin sandbox frames and terminable workers. Python loads pinned Pyodide on demand. Rust code runs on the public Rust Playground only after an explicitly labeled action. HTML/CSS/JS previews are sandboxed with network access disabled. Failed runtime loading, errors, stop/timeouts and unsaved storage failures remain visible. Original course links and official CS50/LeetCode checks are distinct from local practice.

All new records use separate keys; the original track indices, SRS and completion keys retain their meanings. Editable code/notes autosave, while course completion is explicit. Panels stack on tablets/phones, PDF pages scroll within their reader, and readable code can scroll horizontally inside its editor.

## Extracted mathematics exercises

Reading notes and exercise working sit on the left; the larger textbook reader sits on the right. On narrow screens, working comes first and the reader follows. Keep DOM and visual order aligned. The desktop reader stays visible while long question content scrolls.

Practice extracts individual native PDF questions on demand, with an actual question selector, previous/next navigation, challenge markers, source excerpts preserving tables/diagrams/formulas, selectable text, and separate saved working. Shared directions stay with the relevant questions. Source page controls remain available. Question answers are hidden on selection and offered only when an exact section/number match was extracted; even-numbered answers are not invented. Completion is reversible. Existing saved books and numeric exercise drafts remain compatible; catalogs use separate versioned IndexedDB keys. Missing labels and parsing failures are explicit, with the source PDF still available.

All four math stages use the same orientation: Watch has selection/actions on the left and video on the right; Read and Practice have notes/questions/working on the left and textbook on the right; Review has card creation on the left and the unit checklist on the right. Use the same column proportions and left-first mobile/keyboard order throughout.

A shared Swap sides button reverses all four math stages and saves the preference in `interview-helper-math-layout-v1`. Material defaults to the right. Swap the working panel in DOM order without remounting the video or PDF; retain form values, selected question, page and playback. Both columns are equally wide on desktop. Preserve the chosen DOM order when stacked on phones.

Playlist order sets lesson order. Selecting a reading never changes the lesson. List every section of a lesson even when it was read earlier, with a read mark. Lectures for a section are one flat list in playlist order; choosing one replaces only the material panel and keeps notes, drafts and page. Read is clipped to the section and stops before its exercises unless the learner browses the whole book.

The optional answer key lives in Textbook & course, as a private ZIP import. Its status reports verified coverage and import failures. In Practice, the existing reveal control distinguishes textbook odd answers from imported even worked solutions. Even solutions render native PDF excerpts with selectable text in a disclosure; no answers appear before reveal, and selecting another question hides them. The imported key is stored separately from textbook/progress and can be removed independently. No copyrighted book or solution text is committed.
