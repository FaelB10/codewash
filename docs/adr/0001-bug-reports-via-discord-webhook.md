# ADR 0001: Bug reports are sent to a Discord webhook

- Status: accepted
- Date: 2026-11-18

## Context

The bug report button did nothing (DEBT-14). The subject asks that the contact be configurable, that reports carry
screenshots, game files and error logs, and that we can tell the report was received.
The game has no backend: it is a static Vite build, also packaged as a portable Electron `.exe`.

## Options considered

| Option                      | Attachments                                       | Proof of reception                      | Needs a server            | Verdict                                    |
| --------------------------- | ------------------------------------------------- | --------------------------------------- | ------------------------- | ------------------------------------------ |
| `mailto:` link              | No (mail clients ignore attachments in `mailto:`) | No                                      | No                        | Rejected: can't carry the save or the logs |
| Our own HTTP API            | Yes                                               | Yes                                     | Yes, to host and maintain | Rejected: too much for a school-day tool   |
| Form service (Formspree...) | Paid plans only                                   | Yes                                     | No                        | Rejected: account and cost                 |
| **Discord webhook**         | Yes, 10 files per message                         | Yes, `?wait=true` answers after posting | No                        | **Chosen**                                 |

## Decision

- `src/utils/bugReport.js` builds a `multipart/form-data` body in the Discord webhook format and POSTs it to
  `VITE_BUG_REPORT_URL` (from `.env`, baked in at build time).
- `src/utils/errorLog.js` keeps the last 200 warnings / errors in memory (it wraps `console.warn` / `console.error`
  and listens to `error` / `unhandledrejection`). This also addresses DEBT-19: errors are no longer console-only.
- Success is shown only on a `2xx` answer. Errors are shown and the form is kept.

## Consequences

- Changing the contact means editing `.env` and rebuilding. No code change.
- The webhook URL is readable by anyone who has a build: they could spam the channel. The fix is to delete and
  recreate the webhook. This is accepted debt. Moving to a small relay server would remove it.
- `fetch` is passed as a parameter, so tests run without network.
