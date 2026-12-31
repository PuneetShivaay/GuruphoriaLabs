# GuruphoriaLabs

**v1.1.0 candidate** · The live product now includes 15 JavaScript and 10 React lessons, with browser-local guest learning and separate classroom sessions. [Release notes](docs/release-1.1.md)

## Approved expansion · v1.1.0

Help learners with basic JavaScript explain React behaviour through ten interactive lessons. Preserve the familiar GuruphoriaLabs experience across independent learning and live teaching. Validate the approach with state batching before expanding the curriculum. Keep guest access free, browser-first and bilingual. Protect the existing JavaScript release and its saved work.

[Product decisions](docs/react-lab.md) · [Architecture](ARCHITECTURE.md#react-lab-architecture) · [Milestones 14–29](ROADMAP.md#react-lab-roadmap)

## Original release brief

*See it. Experiment with it. Understand it.*

**Project brief · Milestone 13**

The [product requirements](REQUIREMENTS.md) and [technical architecture](ARCHITECTURE.md) guide the [development roadmap](ROADMAP.md). Challenge dates remain unconfirmed. The four priority JavaScript topics have working lessons in v0.5.0. Teacher Mode shipped in v0.6.0. Local guest history, experiments and backups shipped in v0.7.0. The 15-lesson curriculum, typed predictions and experiment links shipped in v0.8.0. Production passed [release verification](docs/release-verification.md) at v0.9.0. See the [submission checklist](HACKATHON.md). See the [development handoff](HANDOFF.md).

### Brand and product identity

Follow [BRAND.md](BRAND.md) for cross-project identity. Use the existing Guruphoria icon followed by **GuruphoriaLabs** as one word, with Guruphoria in primary blue and Labs in accent blue. Follow the [live Guruphoria website](https://guruphoria.netlify.app/) and its [source styles](https://github.com/PuneetShivaay/Guruphoria/blob/5efc22a/src/app/globals.css). Preserve Poppins headings, Inter body text and both themes. The product tagline is “See it. Experiment with it. Understand it.”

The early mockups are interaction references only. They predate these decisions. Keep the parent website and this project independent.

## 1. What learners will do

GuruphoriaLabs is a free interactive website where learners predict how a technical system behaves, watch each step, then change an input and test their understanding.

The first audience is students following [Guruphoria](https://guruphoria.netlify.app/) technical classes in English or Hinglish. Puneet can teach from the same visualizations during an OBS recording or YouTube Live session. A link in the video description takes learners directly to the experiment without requiring an account.

### First lesson and flagship demonstration

The first curriculum lesson introduces the Call Stack through basic synchronous execution. The homepage and hackathon demonstration use the following Event Loop experiment. See the [finalized functional requirements](REQUIREMENTS.md#javascript-lab) for the 15-lesson target and editing boundaries.

1. Ask learners to predict the output of an example that logs **Start**, schedules a zero-millisecond timer that logs **Timer**, then logs **End**.
2. Step through the highlighted lines. Show the call stack, timer, task queue and console side by side. Explain why the timer callback waits even with a zero delay.
3. Reveal **Start → End → Timer**. Let the learner rewind to the moment the timer was scheduled.
4. Add a resolved Promise with a handler that logs **Promise**. Ask for a new prediction before playing the trace.
5. Reveal **Start → End → Promise → Timer**. Show the microtask queue draining before the timer task runs. Share the modified experiment for practice when custom sharing is available.

**Learning goal** — The learner can explain the order in a new example, including why the Promise handler runs before the timer callback.

## 2. Product features

| Mode | Experience | Proposed priority |
|---|---|---|
| Learn | Guided examples with synchronized line highlighting, animated state changes and a short explanation of what happened and why. | Core |
| Experiment | Edit supported examples, change inputs, run again and compare the resulting console output. | Core |
| Predict | Commit to an output order before revealing the trace. Explain the first difference between the prediction and the result. | Core |
| Teacher | Full-screen layout, large labels, keyboard controls and a way to hide answers until the class is ready. Designed for OBS and live teaching. | Core |
| Challenge | Short exercises with expected results, hints, retries and locally saved progress. | After the core works |
| Share | Open a lesson or a supported edited experiment from a URL. | Lesson links first. Edited links are in scope, subject to time. |

**Shared controls** — Play, pause, previous step, next step, reset and adjustable speed. Show the current step and preserve a readable text explanation when motion is reduced. Provide keyboard navigation, visible focus and labels that do not rely on colour alone.

**Language** — Write and review English and Hinglish explanations. Start with the demonstration above in both languages. Keep code and API names consistent.

## 3. Scope for the challenge

Focus on one polished **JavaScript Lab**. These topics share an execution model and can be demonstrated together.

| Topic | What the learner sees |
|---|---|
| Call stack | Nested calls, return order and the currently executing function |
| Event loop | Synchronous execution, browser timers, queued tasks and when callbacks run |
| Promises and microtasks | How settled Promise handlers enter the microtask queue and when it drains |
| Async/await | Where a function suspends, what continues running and when execution resumes |

**Approved product target (B)** includes all four priority topics above (A) plus execution context, scope, hoisting and closures. Prioritize A for the hackathon. Expand to the remaining topics only after A is accurate, usable in class and tested, if the confirmed window permits. Keep outstanding topics on the product roadmap.

### Proposed simulation boundaries

- Define a small, documented subset of JavaScript. Start with curated examples and constrained edits. Give clear feedback for unsupported syntax.
- Model execution as a sequence of states. The editor, explanations, animation, queues and console should all follow the same trace. Previous and Reset should restore consistent states.
- Use a simulated clock for timers. Distinguish an eligible callback from one that is actually executing. Avoid promising exact wall-clock timing.
- Keep learner input separate from the page’s own execution. Avoid running arbitrary pasted code in the application. Compare trusted example outputs against a real browser during testing.
- Store progress locally. Explain that clearing browser data can erase it. Keep private code, credentials and personal information out of shared links.

## 4. Expansion after the challenge

| Future lab | Interactive experiment |
|---|---|
| React | Change state and compare component renders, parent and child behaviour, reconciliation and actual DOM updates. |
| AI | Explore tokenization, embeddings, vector similarity, RAG, context windows, prompt costs, agents, tool calls and MCP. Change documents, retrieval count and thresholds. Clearly label simulated model responses. |
| Networking | Follow a browser request through DNS, server and database. Change latency, caching and failure conditions. |
| System design | Connect load balancers, servers, caches and databases. Experiment with traffic, scaling, failures and estimated costs. |
| Git | Visualize commits, branches, merges and conflicts. |
| Databases | Explore queries, indexes and how data is retrieved. |

Each new lab can support a YouTube lesson, a shareable experiment and a follow-up challenge. A future address such as `labs.guruphoria.com` depends on domain ownership. A free hosting address is sufficient for launch.

## 5. Architecture and cost

| Area | Direction | Purpose |
|---|---|---|
| Application | React, TypeScript, Vite | Shared interface, typed execution states and static builds |
| Styling | Tailwind CSS | Responsive learner and presentation layouts |
| Animation | Motion | Animate transitions while keeping playback logic independent |
| Code editor | CodeMirror 6 | Editable examples and current-line highlighting. Verify mobile usability and load time. |
| Diagrams | React Flow | Optional for later interactive node diagrams. Simple queues can use ordinary HTML and CSS. |
| Simulation | Acorn and TypeScript | Validate the [supported subset](docs/call-stack-engine.md) and generate deterministic traces. |
| Progress | IndexedDB with Dexie | Save preferences, attempts and lesson progress on the current device |
| Testing | Vitest and Playwright | Verify execution rules, playback, keyboard interaction and complete user journeys |
| Delivery | pnpm, GitHub feature branches and pull requests, GitHub Actions, Netlify preferred | Reproducible installs, review, automated checks and a public demo |

Use one modular application, structured lesson files and a custom deterministic engine. The [decision record](ARCHITECTURE.md) identifies the approved choices. Styling, animation, diagram and test libraries above remain candidates.

**Operating target** — ₹0 per month within free-tier limits. The proposed first release needs no paid AI API, dedicated backend, cloud database, video hosting or purchased domain. Check current quotas before deployment. Codex supports development. The learning experience can run entirely in the browser.

### Production quality and future growth

Keep the challenge release small enough to validate with a class. Evaluate each implementation decision against how easily another contributor could extend, test and maintain it.

- Keep lesson content, translations and expected outcomes separate from playback controls. A new lesson using existing concepts should require only content, examples and verification.
- Keep JavaScript execution rules inside the JavaScript Lab. Future labs should be able to provide their own steps and visualizations while reusing playback, accessibility and teacher controls where appropriate.
- Give lessons stable identifiers so links and saved progress survive changes to titles and translations. Document how older saved data will be handled when its format changes.
- Test learner-visible behaviour and execution accuracy. Check keyboard use, mobile layouts and loading performance before release. Record architectural decisions, trade-offs and extension instructions alongside the relevant work.
- Introduce shared abstractions or services when a concrete feature needs them. Revisit the browser-only approach if future requirements introduce accounts or cross-device progress.

Keep commits focused. Write each subject around the specific change and explain the reason, trade-offs and checks in the body when useful. Link evidence to the corresponding commit.

## 6. Hackathon requirements

Based on the supplied [project submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform) and [GeeksforGeeks event page](https://www.geeksforgeeks.org/build-with-codex). The advertised prize pool is ₹6 lakh.

**Workshop attendance date** — Pending confirmation.

**Deadline** — Start and submit within one month of attendance. Verify the exact cutoff and time zone before scheduling the build.

- [ ] Build individually with Codex. Create a new, working, publicly accessible project. Keep the existing Guruphoria site separate.
- [x] Complete and document all eight stages below.
- [x] Publish a public GitHub repository with source code, commit history, `AGENTS.md` and tests.
- [x] Provide a live URL or runnable release and clear setup instructions.
- [ ] Upload one Codex evidence pack of at most 10 MB. Document lifecycle stages, capabilities and models used.
- [ ] Exclude confidential employer code, customer data and credentials from the project and evidence. Review repository history and screenshots before publishing.
- [ ] Complete the form with response email, name, registered Codex email, attendance date, project title, repository URL, evidence file and demo or release link. Retain the emailed confirmation.

Pull requests with `@codex review`, scheduled tasks, skills and GitHub Actions are welcome additions. The Automate stage is required, but the particular automation tool is optional. The supplied form does not require a paid AI integration.

### Codex evidence plan

| Required stage | Evidence to collect |
|---|---|
| Understand | Learner questions, current teaching workflow and feedback on where explanations become difficult |
| Plan | Scope, example traces, wireframes, technical decisions and acceptance criteria |
| Build | Codex prompts and responses linked to features, files and commits |
| Test | Expected versus observed output, browser comparisons, test runs and regression cases |
| Review | Review comments, accessibility findings, corrections and follow-up checks |
| Document | README, AGENTS.md, setup instructions, supported syntax and teacher guide |
| Ship | Release commit, public URL and a clean-browser verification |
| Automate | Workflow configuration and a successful automated build and test run |

Keep a private session log from the first project conversation, including planning. Preserve relevant chats, timestamps, prompts, responses, model names, effort settings, token counts and capabilities where available. Mark unavailable metadata honestly. Link evidence to decisions and outcomes. Redact private details and verify the upload format and size before submission.

## 7. Development roadmap

The founder approved [13 milestones and 10 planned versions](ROADMAP.md#approved-version-plan), from v0.1.0 to v1.0.0. Once implementation is authorized, Codex handles routine technical decisions and the founder reviews each milestone. Schedule the work against the confirmed challenge window.

**Success check** — Can a learner open a lesson without signing in, predict the output, step back to explain a mistake and correctly predict a changed example? Can Puneet teach the same lesson on screen without revealing the answer early?

**Outstanding** — Confirm the workshop date and cutoff and validate the planned examples with learners.
