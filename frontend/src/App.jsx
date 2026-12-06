import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext.jsx';
import TopBar from './components/TopBar.jsx';
import SideNav from './components/SideNav.jsx';
import MobileNav from './components/MobileNav.jsx';
import SpeechDock from './components/SpeechDock.jsx';
import FloatingRepeat from './components/FloatingRepeat.jsx';
import Toast from './components/Toast.jsx';
import Onboarding from './components/Onboarding.jsx';
import TalkPage from './pages/TalkPage.jsx';
import BuildPage from './pages/BuildPage.jsx';
import BodyPage from './pages/BodyPage.jsx';
import PhrasesPage from './pages/PhrasesPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import { loadJSON, saveJSON } from './utils/storage.js';

const PAGE_IDS = ['talk', 'build', 'body', 'phrases', 'history', 'settings'];
const PAGE_KEYS = {
  talk: 'nav.talk',
  build: 'nav.build',
  body: 'nav.body',
  phrases: 'nav.phrases',
  history: 'nav.history',
  settings: 'nav.settings',
};

function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <span className="backdrop__grid" />
      <span className="backdrop__blob backdrop__blob--teal" />
      <span className="backdrop__blob backdrop__blob--coral" />
      <span className="backdrop__blob backdrop__blob--amber" />
    </div>
  );
}

function Shell() {
  const { t, onboarding } = useApp();
  const [page, setPage] = useState(() => {
    const saved = loadJSON('voicebridge_page_v2', 'talk');
    return PAGE_IDS.includes(saved) ? saved : 'talk';
  });

  useEffect(() => {
    saveJSON('voicebridge_page_v2', page);
    document.title = `${t(PAGE_KEYS[page])} · ${t('app.name')}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [page, t]);

  const renderPage = () => {
    switch (page) {
      case 'build':
        return <BuildPage />;
      case 'body':
        return <BodyPage />;
      case 'phrases':
        return <PhrasesPage />;
      case 'history':
        return <HistoryPage />;
      case 'settings':
        return <SettingsPage />;
      case 'talk':
      default:
        return <TalkPage />;
    }
  };

  return (
    <div className="app">
      <Backdrop />
      <a className="skip-link" href="#main">
        {t('common.skip')}
      </a>

      <TopBar onOpenSettings={() => setPage('settings')} />

      <div className="layout">
        <SideNav page={page} onNavigate={setPage} />
        <main id="main" className="main" tabIndex={-1}>
          <div className="page-enter" key={page}>
            {renderPage()}
          </div>
          <footer className="app-footer">
            <span>{t('app.footer')}</span>
            <span>{t('app.madeBy')}</span>
          </footer>
        </main>
      </div>

      <SpeechDock />
      <FloatingRepeat />
      <MobileNav page={page} onNavigate={setPage} />
      <Toast />
      {!onboarding.onboarded && <Onboarding />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
