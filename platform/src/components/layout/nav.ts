import { BarChart3, Bookmark, Brain, Cloud, Compass, LayoutDashboard, Network, Route, Server, Settings, User, type LucideIcon } from 'lucide-react';

export interface NavPage {
  label: string;
  to: string;
  icon: LucideIcon;
}

export const WORKSPACE_NAV: NavPage[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Explore', to: '/explore', icon: Compass },
  { label: 'Learning paths', to: '/paths', icon: Route },
  { label: 'Bookmarks', to: '/bookmarks', icon: Bookmark },
  { label: 'My progress', to: '/progress', icon: BarChart3 },
];

export const CATEGORY_ICON: Record<string, LucideIcon> = {
  infrastructure: Server,
  'ai-engineering': Brain,
  'cloud-computing': Cloud,
  'system-design': Network,
};

export const ACCOUNT_NAV: NavPage[] = [
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'Profile', to: '/settings?section=profile', icon: User },
];

export const NAV_PAGES: NavPage[] = [...WORKSPACE_NAV, ...ACCOUNT_NAV.slice(0, 1)];
