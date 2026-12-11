# ADR 0003: Inject clock, random, and storage dependencies

- Status: accepted
- Date: 2026-11-27

## Context

`App.jsx` and game utilities directly called globals (`new Date()`, `Math.random()`, `localStorage`). This made unit and characterization tests brittle or reliant on global monkey-patching (DEBT-08).

## Options considered

| Option                                                    | Cost                                 | Verdict    |
| --------------------------------------------------------- | ------------------------------------ | ---------- |
| Global mocking everywhere (`vi.stubGlobal`)               | Fragile, leaks between tests         | Rejected   |
| React Context for all platform APIs                       | Extra boilerplate for pure helpers   | Rejected   |
| **Default-parameter injection** (`src/utils/platform.js`) | Tiny, zero-dependency, 100% testable | **Chosen** |

## Decision

- Create `src/utils/platform.js` exporting `defaultClock`, `defaultRandom`, and `defaultStorage`.
- `App` accepts optional `{ clock = defaultClock, random = defaultRandom, storage = defaultStorage }` props, defaulting to the real browser APIs in production.
- Tests can pass deterministic fakes directly without global stubs.

## Consequences

- `App.jsx` and future hooks (`useSave`, `useGameState`) can be tested deterministically.
- Existing callers (`<App />` in `main.jsx`) require zero changes thanks to default parameter values.
