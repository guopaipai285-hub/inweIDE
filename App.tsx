import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Preloader } from './components/Preloader';
import { LandingView } from './views/LandingView';
import { LibraryView } from './views/LibraryView';
import { IDEView } from './views/IDEView';
import { DashboardView } from './views/DashboardView';
import { ViewState } from './types';

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewState>('landing');

  // Prevent scrolling on body when loading
  useEffect(() => {
    if (loading) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'auto';
  }, [loading]);

  if (loading) {
    return <Preloader onComplete={() => setLoading(false)} />;
  }

  if (view === 'landing') {
    return <LandingView setView={setView} />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <Sidebar currentView={view} setView={setView} />
      <main className="flex-1 h-full overflow-hidden relative">
        {view === 'library' && <LibraryView />}
        {view === 'ide' && <IDEView />}
        {view === 'dashboard' && <DashboardView />}
      </main>
    </div>
  );
};

export default App;
