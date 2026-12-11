/**
 * Bug reports are POSTed as multipart/form-data to a webhook configured at build time
 * (VITE_BUG_REPORT_URL in .env, see docs/BUG_REPORTING.md). The format is Discord's webhook format:
 * a `payload_json` field with the message, then `files[n]` attachments.
 */

export const BUG_REPORT_URL = import.meta.env.VITE_BUG_REPORT_URL || '';
export const MAX_SCREENSHOTS = 5; // Discord accepts 10 files per message: 5 screenshots + save + log + environment
const MAX_MESSAGE = 2000; // Discord message limit

const jsonFile = (data) =>
  new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });

/** Snapshot of every localStorage entry (the game keeps its saves there). */
export const readSaveData = (storage = localStorage) =>
  Object.fromEntries(
    Object.keys(storage).map((key) => [key, storage.getItem(key)]),
  );

/**
 * @param {object} report
 * @param {string} report.description - what the player wrote
 * @param {File[]} [report.screenshots] - images picked by the player
 * @param {object|null} [report.saveData] - game save, null when the player opted out
 * @param {string} report.errorLog - text of the error log
 * @param {object} report.environment - app version, user agent, date...
 * @returns {FormData}
 */
export const buildBugReport = ({
  description,
  screenshots = [],
  saveData = null,
  errorLog,
  environment,
}) => {
  const form = new FormData();
  const content = `🐛 **Bug report**\n${description}`.slice(0, MAX_MESSAGE);
  form.append('payload_json', JSON.stringify({ content }));

  const files = [
    ...screenshots.slice(0, MAX_SCREENSHOTS).map((file) => [file, file.name]),
    ...(saveData ? [[jsonFile(saveData), 'save.json']] : []),
    [new Blob([errorLog], { type: 'text/plain' }), 'errors.log'],
    [jsonFile(environment), 'environment.json'],
  ];
  files.forEach(([blob, name], i) => form.append(`files[${i}]`, blob, name));
  return form;
};

/**
 * Send the report. Resolves when the server confirmed reception (2xx), rejects otherwise.
 * `?wait=true` makes Discord answer only once the message is posted.
 */
export const sendBugReport = async (
  form,
  url = BUG_REPORT_URL,
  fetchFn = fetch,
) => {
  if (!url)
    throw new Error(
      'Bug reporting is not configured (VITE_BUG_REPORT_URL is empty).',
    );
  const target = url.includes('?') ? `${url}&wait=true` : `${url}?wait=true`;
  const response = await fetchFn(target, { method: 'POST', body: form });
  if (!response.ok)
    throw new Error(`Bug report rejected: HTTP ${response.status}`);
};
