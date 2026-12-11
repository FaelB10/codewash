import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import LanguageProvider from './i18n/LanguageProvider';
// Font bundled with the game: it works offline (DEBT-16)
import '@fontsource/vt323';
import './index.css';
import { installErrorLog } from './utils/errorLog';
import LoadingScreen from './components/ui/LoadingScreen';

installErrorLog();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      <App />
      <LoadingScreen />
    </LanguageProvider>
  </React.StrictMode>,
);
