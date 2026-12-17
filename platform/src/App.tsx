import { useEffect } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { TrackPage } from './pages/TrackPage';
import { ModulePage } from './pages/ModulePage';
import { PathsPage, PathPage } from './pages/PathsPage';
import { ProgressPage } from './pages/ProgressPage';
import { rankFor, useProgress } from './progress';
import { ALL_MODULES, TRACKS } from './data/curriculum';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  const p = useProgress();
  const { current } = rankFor(p.xp);
  return (
    <>
      <ScrollToTop />
      <div className="draft-banner">Draft preview: content and games are early versions. Tell us what to change.</div>
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark">S</span> Stackwise
        </Link>
        <nav>
          <NavLink to="/" end>Learn</NavLink>
          <NavLink to="/paths">Paths</NavLink>
          <NavLink to="/progress">Progress</NavLink>
        </nav>
        <Link to="/progress" className="xp-pill" title="Your experience points">
          {current.name} · {p.xp} XP
        </Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/track/:slug" element={<TrackPage />} />
          <Route path="/module/:id" element={<ModulePage />} />
          <Route path="/paths" element={<PathsPage />} />
          <Route path="/paths/:slug" element={<PathPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <footer className="footer">Stackwise draft · {TRACKS.length} tracks · {ALL_MODULES.length} modules · 3 levels · a game and a 3D lab in every module</footer>
    </>
  );
}
