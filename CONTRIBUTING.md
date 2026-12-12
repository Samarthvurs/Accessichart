# Contributing

Thanks for helping make charts accessible.

## Setup

```sh
npm ci
npx playwright install chromium
```

## Before opening a pull request

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:a11y
```

CI runs the same commands and fails on any axe violation.

## Ground rules

- No runtime dependencies.
- Semantic HTML first; ARIA only where no native element exists.
- Never use `innerHTML` with data-derived content (ESLint enforces this).
- Every user-facing string goes in `src/a11y/strings.ts`.
- If you change a theme color, run `npm run docs:contrast` and keep every pair at or above its requirement.
- New behavior needs a test, and a row in `docs/audit/traceability.md` if it relates to a requirement.

## Reporting accessibility problems

Open an issue and say which browser, operating system and assistive technology you use, what you expected, and what happened. A short recording or the exact words your screen reader said helps a lot.
