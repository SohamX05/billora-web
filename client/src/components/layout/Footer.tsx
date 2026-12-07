import { Link } from 'react-router-dom';
import { brand, company, footerLinks } from '../../content/site';
import { Logo } from './Logo';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__about">
          <Logo />
          <p className="footer__tagline">{brand.tagline}</p>
          {/* MADE-UP: company details come from content/site.ts */}
          <address className="footer__address">
            <span>{company.legalName}</span>
            {company.addressLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
            <a href={`mailto:${company.supportEmail}`}>{company.supportEmail}</a>
            <a href={company.phoneHref}>{company.phoneDisplay}</a>
            <span>{company.supportHours}</span>
          </address>
        </div>

        {footerLinks.map((group) => (
          <nav key={group.heading} className="footer__col" aria-label={group.heading}>
            <h2 className="footer__heading">{group.heading}</h2>
            <ul>
              {group.links.map((l) => (
                <li key={l.label}>
                  {l.href.startsWith('/') ? <Link to={l.href}>{l.label}</Link> : <a href={l.href}>{l.label}</a>}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container footer__bottom">
        <p>
          © {year} {company.legalName}. GSTIN {company.gstin}.
        </p>
        <p>Made in India for Indian businesses.</p>
      </div>
    </footer>
  );
}
