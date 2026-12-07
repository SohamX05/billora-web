import { Link } from 'react-router-dom';
import { legalDocs, type LegalDoc } from '../content/legal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { DemoNote } from '../components/ui/DemoNote';
import './pages.css';

/** Privacy / Terms / Refund. MADE-UP: text lives in content/legal.ts. */
export function LegalPage({ slug }: { slug: LegalDoc['slug'] }) {
  const doc = legalDocs[slug];
  useDocumentTitle(doc.title);
  return (
    <div className="page legal">
      <div className="container legal__inner">
        <h1 className="page__title">{doc.title}</h1>
        <p className="legal__updated">Last updated: {doc.updated}</p>
        <DemoNote title="Placeholder">This policy has not been written yet. Have a lawyer write it before launch.</DemoNote>
        {doc.sections.map((s) => (
          <section key={s.heading} className="legal__section">
            <h2>{s.heading}</h2>
            <p>{s.body}</p>
          </section>
        ))}
        <nav className="legal__nav" aria-label="Other policies">
          {Object.values(legalDocs)
            .filter((d) => d.slug !== slug)
            .map((d) => (
              <Link key={d.slug} to={`/${d.slug}`}>
                {d.title}
              </Link>
            ))}
        </nav>
      </div>
    </div>
  );
}
