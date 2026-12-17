import { useLocation } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import { Breadcrumb, type Crumb } from '../common/Breadcrumb';
import { ThemeToggle } from '../common/ThemeToggle';
import { openSearch } from '../common/SearchCommand';
import { findModule, findTrack, PATHS } from '../../data/curriculum';
import { categoryOf, findCategory } from '../../data/categories';

/** Works out the breadcrumb trail from the current route. */
function crumbsFor(pathname: string, search: string): Crumb[] {
  const seg = pathname.split('/').filter(Boolean);
  const params = new URLSearchParams(search);
  switch (seg[0]) {
    case undefined:
      return [{ label: 'Dashboard' }];
    case 'explore': {
      const c = findCategory(params.get('category'));
      return c ? [{ label: 'Explore', to: '/explore' }, { label: c.title }] : [{ label: 'Explore' }];
    }
    case 'track': {
      const t = findTrack(seg[1] ?? '');
      const c = t && categoryOf(t);
      return [{ label: 'Explore', to: '/explore' }, ...(c ? [{ label: c.title, to: `/explore?category=${c.slug}` }] : []), { label: t?.title ?? 'Track' }];
    }
    case 'module': {
      const f = findModule(seg[1] ?? '');
      if (!f) return [{ label: 'Explore', to: '/explore' }, { label: 'Topic' }];
      return [{ label: 'Explore', to: '/explore' }, { label: f.track.title, to: `/track/${f.track.slug}` }, { label: f.module.title }];
    }
    case 'paths': {
      const p = PATHS.find((x) => x.slug === seg[1]);
      return p ? [{ label: 'Learning paths', to: '/paths' }, { label: p.title }] : [{ label: 'Learning paths' }];
    }
    case 'bookmarks':
      return [{ label: 'Bookmarks' }];
    case 'progress':
      return [{ label: 'My progress' }];
    case 'settings':
      return [{ label: 'Settings' }];
    default:
      return [{ label: 'Not found' }];
  }
}

export function AppHeader({ onMenu }: { onMenu: () => void }) {
  const { pathname, search } = useLocation();
  const isMac = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform);
  return (
    <header className="header">
      <button className="icon-btn mobile-only" onClick={onMenu} aria-label="Open navigation"><Menu size={18} /></button>
      <div className="header-crumbs">
        <Breadcrumb items={crumbsFor(pathname, search)} />
      </div>
      <div className="header-actions">
        <button className="search-trigger desktop-only" onClick={openSearch} aria-label="Search (Ctrl+K)">
          <Search size={14} aria-hidden /> <span>Search…</span>
          <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
        </button>
        <button className="icon-btn mobile-only" onClick={openSearch} aria-label="Search"><Search size={16} /></button>
        <ThemeToggle />
      </div>
    </header>
  );
}
