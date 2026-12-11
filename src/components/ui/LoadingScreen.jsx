import React, { useEffect, useState } from 'react';
import { useTranslation } from '../../i18n';

/**
 * Covers the game until every image on screen has loaded, with a percentage (mission Performance, DEBT-15).
 * It watches the page's images instead of a hard-coded list, so it stays right for every theme.
 */
const LoadingScreen = ({ timeoutMs = 10000, intervalMs = 100 }) => {
  const { t } = useTranslation();
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => {
      const images = [...document.images];
      const loaded = images.filter((img) => img.complete).length;
      const allLoaded = images.length > 0 && loaded === images.length;
      // Never block the game: after the timeout, show it even if an image is still loading
      if (allLoaded || Date.now() - start >= timeoutMs) {
        clearInterval(id);
        setDone(true);
      } else if (images.length > 0) {
        setProgress(Math.round((loaded * 100) / images.length));
      }
    }, intervalMs);
    return () => clearInterval(id);
  }, [timeoutMs, intervalMs]);

  if (done) return null;
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-stone-900 text-white">
      <div className="text-4xl">{t('loading.title')}</div>
      <div
        role="progressbar"
        aria-label={t('loading.title')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="w-72 h-6 bg-stone-700 rounded-full overflow-hidden border-2 border-stone-500"
      >
        <div
          className="h-full bg-green-500 transition-all duration-100"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <div className="text-2xl">{progress} %</div>
    </div>
  );
};

export default LoadingScreen;
