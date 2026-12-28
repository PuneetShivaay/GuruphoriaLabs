# GuruphoriaLabs

Free interactive lessons for technical learners and teachers. The first JavaScript lesson connects the [Call Stack simulator](docs/call-stack-engine.md) to an editable example with bilingual guidance.

## Try the Call Stack lesson

Open `/labs/javascript/call-stack/basic-execution` after starting the development server. Choose Next three times. At step 4, greet runs while welcome waits. Advance once to see the return value. Choose Previous to restore the original frames. Play to the end and check the console for **Hello, Asha!**

Change Asha in the editor and choose Run. Reset rewinds the current code. Restore code asks before discarding edits. Choose the optional Return values example to see how a caller uses a result. Other topics remain previews.

Reaching the final step of the unmodified guided example marks this lesson complete for the current app visit, including navigation to My Progress. Refresh clears completion. Leaving the lesson discards drafts. Theme and language preferences use local browser storage when available.

## Local setup

Use Node.js 24.19.0 and pnpm 11.25.0. If pnpm is missing, run `npm install --global pnpm@11.25.0` with Node 24 active.

```sh
git clone https://github.com/PuneetShivaay/GuruphoriaLabs.git
cd GuruphoriaLabs
pnpm install --frozen-lockfile
pnpm check
pnpm dev
```

For an unmerged pull request, switch to its branch before installing. Open the local URL printed by Vite. No credentials or environment files are required. To inspect the production bundle, run `pnpm build` followed by `pnpm preview`.

See [contributor instructions](CONTRIBUTING.md) and [agent guidance](AGENTS.md) for verification and review.

## Project documents

- [Project brief](PROJECT-BRIEF.md) covers product scope, costs and milestones.
- [Technical architecture](ARCHITECTURE.md) records the ten approved decisions and module responsibilities.
- [Approved roadmap](ROADMAP.md) maps 13 milestones to 10 planned versions and defines the review after each milestone.
- [Product requirements](REQUIREMENTS.md) records approved learner journeys, the JavaScript curriculum and open decisions.
- [Challenge checklist](HACKATHON.md) tracks the submission requirements.
- [Evidence pack draft](evidence/EVIDENCE-PACK.md) tracks work completed with Codex.

GuruphoriaLabs is an independent project for the GeeksforGeeks × OpenAI Build with Codex One-Month Challenge. It follows [Guruphoria’s](https://guruphoria.netlify.app/) existing visual identity.

## Early concepts

These images predate the final naming and branding decisions. They illustrate possible learning interactions. The old wordmark, colours and typography are superseded.

[Homepage](design/homepage.png) · [JavaScript Lab](design/javascript-lab.png)

These are static design proposals. The Live badge represents the intended launch state. Remove Open lab actions from unavailable cards. In the lesson, highlight the next line and keep timer status distinct from the queued callback. The predicted console order is Start, End, Timer.

The [JavaScript Lab requirements](REQUIREMENTS.md#javascript-lab) target 15 lessons across call stack, event loop, Promises and async/await. Start learning with Call Stack. The homepage demo pairs a zero-delay timer with a Promise. The broader curriculum adds execution context, scope, hoisting and closures. The challenge window remains unconfirmed.
