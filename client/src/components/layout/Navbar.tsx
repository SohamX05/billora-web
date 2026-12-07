import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { navLinks } from '../../content/site';
import { useAuth } from '../../hooks/useAuth';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import './layout.css';

/**
 * Top bar. "Log in", "Try free" and "Buy now" jump to the matching tab of the
 * Get Billora section further down the page (see GetBillora.tsx).
 */
export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { session } = useAuth();

  useEffect(() => setOpen(false), [location.key]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const accountHref = session.authenticated ? (session.user?.role === 'admin' ? '/admin' : '/account') : '/#login';
  const accountLabel = session.authenticated ? (session.user?.role === 'admin' ? 'Admin' : 'Account') : 'Log in';

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''} ${open ? 'nav--open' : ''}`}>
      <div className="nav__inner container">
        <Link to="/" className="nav__brand" aria-label="Billora home">
          <Logo />
        </Link>

        <nav className="nav__links" aria-label="Main">
          {navLinks.map((l) => (
            <Link key={l.href} to={l.href} className="nav__link">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="nav__actions">
          <Link to={accountHref} className="btn btn--ghost btn--sm nav__login">
            {accountLabel}
          </Link>
          <Link to="/#trial" className="btn btn--outline btn--sm nav__hide-sm">
            Try free
          </Link>
          <Link to="/#buy" className="btn btn--solid btn--sm">
            Buy now
          </Link>
          <ThemeToggle />
          <button
            type="button"
            className="nav__menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
            </svg>
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="nav__mobile" hidden={!open}>
        <nav className="container nav__mobile-inner" aria-label="Mobile">
          {navLinks.map((l) => (
            <Link key={l.href} to={l.href} className="nav__mobile-link">
              {l.label}
            </Link>
          ))}
          <div className="nav__mobile-actions">
            <Link to={accountHref} className="btn btn--ghost">
              {accountLabel}
            </Link>
            <Link to="/#trial" className="btn btn--outline">
              Start free trial
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
