# Bug reporting

The 🐛 button (bottom right of the main screen) opens a form. The player describes the problem,
can add screenshots, and sends. The report lands in a Discord channel chosen by whoever builds the game.

## What is sent

| Part               | Content                                                                                          | Can the player remove it?           |
| ------------------ | ------------------------------------------------------------------------------------------------ | ----------------------------------- |
| Message            | The description the player typed (cut at 2000 characters)                                        | No (required)                       |
| `*.png` / `*.jpg`  | Up to 5 screenshots picked by the player                                                         | Yes, optional                       |
| `save.json`        | Every `localStorage` entry: the saves of all profiles                                            | Yes, "Attach my game save" checkbox |
| `errors.log`       | The last 200 warnings / errors (console warnings, uncaught errors, unhandled promise rejections) | No                                  |
| `environment.json` | Game version, browser / Electron user agent, language, date                                      | No                                  |

## Configure the contact (5 minutes, no code)

1. In Discord, open the channel that should receive reports → **Edit channel** → **Integrations** → **Webhooks** →
   **New webhook** → **Copy webhook URL**.
2. At the project root, copy `.env.example` to `.env` and paste the URL:
   ```
   VITE_BUG_REPORT_URL=https://discord.com/api/webhooks/...
   ```
3. Rebuild: `npm run dev` for testing, `npm run electron:build` for the `.exe`.
   The URL is baked into the build, so a copy built without `.env` shows "Bug reporting is not configured".

Any endpoint that accepts Discord's webhook format (`multipart/form-data` with `payload_json` and `files[n]`) works.

## How do we know the report was received?

- The request is sent with `?wait=true`: Discord only answers once the message is posted.
  The form shows **"Thanks! Your report was received."** only on a `2xx` answer. Any other answer, or no network,
  shows the error and keeps what the player typed so they can retry.
- Automated: `src/utils/bugReport.test.js` and `src/components/modals/BugReportModal.test.jsx` check the exact
  payload and every success / failure path with a mocked `fetch` (`npm test`).
- Manual check after configuring: send a report and look at the channel. You should see the message and the attachments.

## Known limits

- Anyone holding a build can read the webhook URL and post to the channel. That's acceptable for a school project, but it's
  recorded as debt (see `docs/adr/0001-bug-reports-via-discord-webhook.md`). If it's ever abused, delete the webhook
  in Discord and create a new one.
- No automatic screenshot: the player attaches their own (Windows: `Win + Shift + S`).
