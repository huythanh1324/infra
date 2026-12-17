import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useWorkspace, workspace } from '../../workspace';

export function BookmarkButton({ id, title, withLabel }: { id: string; title: string; withLabel?: boolean }) {
  const w = useWorkspace();
  const on = !!w.bookmarks[id];
  const Icon = on ? BookmarkCheck : Bookmark;
  const label = on ? `Remove ${title} from bookmarks` : `Bookmark ${title}`;
  const click = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    workspace.toggleBookmark(id);
  };
  if (withLabel)
    return (
      <button className={`btn btn-flat ${on ? 'btn-on' : 'btn-secondary'}`} onClick={click} aria-pressed={on} aria-label={label}>
        <Icon size={14} /> {on ? 'Bookmarked' : 'Bookmark'}
      </button>
    );
  return (
    <button className="icon-btn bm-btn" onClick={click} aria-pressed={on} aria-label={label} title={on ? 'Bookmarked' : 'Bookmark'}>
      <Icon size={15} fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}
