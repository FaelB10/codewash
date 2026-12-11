import React, { useState } from 'react';
import {
  BUG_REPORT_URL,
  MAX_SCREENSHOTS,
  buildBugReport,
  readSaveData,
  sendBugReport,
} from '../../utils/bugReport';
import { formatErrorLog } from '../../utils/errorLog';
import { version } from '../../../package.json';
import { useTranslation } from '../../i18n';

const BugReportModal = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const [description, setDescription] = useState('');
  const [screenshots, setScreenshots] = useState([]);
  const [includeSave, setIncludeSave] = useState(true);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const close = () => {
    setDescription('');
    setScreenshots([]);
    setIncludeSave(true);
    setStatus('idle');
    setError('');
    onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await sendBugReport(
        buildBugReport({
          description,
          screenshots,
          saveData: includeSave ? readSaveData() : null,
          errorLog: formatErrorLog(),
          environment: {
            version,
            userAgent: navigator.userAgent,
            language: navigator.language,
            date: new Date().toISOString(),
          },
        }),
      );
      setStatus('sent');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={close}
      ></div>
      <div
        role="dialog"
        aria-labelledby="bug-report-title"
        className="relative bg-stone-900 border-4 border-stone-600 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl"
      >
        <h2
          id="bug-report-title"
          className="text-3xl font-bold text-slate-300 uppercase tracking-wider mb-4 text-center"
        >
          {t('bugReport.title')}
        </h2>
        {status === 'sent' ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <p className="text-green-400 text-xl">{t('bugReport.sent')}</p>
            <button
              type="button"
              onClick={close}
              className="bg-stone-700 hover:bg-stone-600 text-white font-bold py-2 px-6 rounded-lg"
            >
              {t('common.close')}
            </button>
          </div>
        ) : (
          <form
            onSubmit={submit}
            className="flex flex-col gap-4 text-stone-300"
          >
            {!BUG_REPORT_URL && (
              <p className="text-amber-400 text-sm">
                {t('bugReport.notConfigured')}
              </p>
            )}
            <label className="flex flex-col gap-1">
              {t('bugReport.description')}
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="bg-stone-800 border-2 border-stone-600 rounded-lg p-2 text-white"
              />
            </label>
            <label className="flex flex-col gap-1">
              {t('bugReport.screenshots', { max: MAX_SCREENSHOTS })}
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setScreenshots([...e.target.files])}
              />
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={includeSave}
                onChange={(e) => setIncludeSave(e.target.checked)}
              />
              {t('bugReport.attachSave')}
            </label>
            <p className="text-stone-500 text-sm">
              {t('bugReport.alwaysAttached')}
            </p>
            {status === 'error' && (
              <p role="alert" className="text-red-400 text-sm">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={!BUG_REPORT_URL || status === 'sending'}
              className="bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white font-bold py-2 px-6 rounded-lg"
            >
              {t(status === 'sending' ? 'bugReport.sending' : 'bugReport.send')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default BugReportModal;
