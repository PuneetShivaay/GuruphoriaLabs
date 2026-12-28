# GuruphoriaLabs

Free interactive lessons for technical learners and teachers. The [v0.1.0 platform](https://github.com/PuneetShivaay/GuruphoriaLabs/tree/v0.1.0) includes responsive navigation, English and Hinglish, light and dark themes and four JavaScript topic previews. The [Call Stack engine](docs/call-stack-engine.md) is tested independently. The interactive lesson and learner progress are upcoming.

Try `/labs/javascript/event-loop/zero-delay-timers` directly or choose a topic from the learning path. Theme and language preferences use local browser storage. When storage is blocked, changes last for the current session.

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
