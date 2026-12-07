import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Doodle } from '../components/doodles/Doodle';
import './pages.css';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <div className="page notfound">
      <div className="container notfound__inner">
        <Doodle name="ledger" className="notfound__doodle" />
        <h1 className="page__title">This page isn’t in our books</h1>
        <p className="page__lede">The link may be old or mistyped. Head back to the home page or start your free trial.</p>
        <div className="notfound__ctas">
          <Link to="/" className="btn btn--solid btn--lg">
            Go to home page
          </Link>
          <Link to="/#trial" className="btn btn--outline btn--lg">
            Start free trial
          </Link>
        </div>
      </div>
    </div>
  );
}
