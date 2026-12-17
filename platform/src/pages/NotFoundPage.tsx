import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';

export function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState icon={Compass} title="Page not found" action={<Link to="/" className="btn btn-secondary">Go to the dashboard</Link>}>
        The link may be out of date. Use search (Ctrl K) to find a topic.
      </EmptyState>
    </div>
  );
}
