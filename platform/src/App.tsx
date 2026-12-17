import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { TrackPage } from './pages/TrackPage';
import { ModulePage } from './pages/ModulePage';
import { PathsPage, PathPage } from './pages/PathsPage';
import { BookmarksPage } from './pages/BookmarksPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AppSidebar } from './components/layout/AppSidebar';
import { AppHeader } from './components/layout/AppHeader';
import { MobileNavigation } from './components/layout/MobileNavigation';
import { SearchCommand } from './components/common/SearchCommand';
import { useThemeSync } from './hooks/useTheme';
import { useWorkspace } from './workspace';
import { ALL_MODULES, TRACKS } from './data/curriculum';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  useThemeSync();
  const w = useWorkspace();
  const [drawer, setDrawer] = useState(false);
  const closeDrawer = useCallback(() => setDrawer(false), []);
  return (
    <>
      <ScrollToTop />
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <div className="shell" data-collapsed={w.sidebarCollapsed}>
        <AppSidebar />
        <div className="shell-main">
          <AppHeader onMenu={() => setDrawer(true)} />
          <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/track/:slug" element={<TrackPage />} />
              <Route path="/module/:id" element={<ModulePage />} />
              <Route path="/paths" element={<PathsPage />} />
              <Route path="/paths/:slug" element={<PathPage />} />
              <Route path="/bookmarks" element={<BookmarksPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <footer className="footer">
            Stackwise draft · {TRACKS.length} tracks · {ALL_MODULES.length} topics · a 3D lab and a game in every topic · progress is saved in this browser
          </footer>
        </div>
      </div>
      <MobileNavigation open={drawer} onClose={closeDrawer} />
      <SearchCommand />
    </>
  );
}
