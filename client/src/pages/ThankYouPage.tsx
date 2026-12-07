import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getDownloadUrl } from '../api';
import { platforms, type PlatformId } from '../content/platforms';
import { company } from '../content/site';
import { formatINRWhole } from '../lib/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../hooks/useAuth';
import { Doodle } from '../components/doodles/Doodle';
import './pages.css';

export type ThankYouState =
  | { kind: 'trial'; name: string; platform: PlatformId; key: string; expiresAt: string }
  | {
      kind: 'purchase';
      name: string;
      platform: PlatformId;
      key: string;
      orderId: string;
      reference: string;
      amount: number;
      invoiceNumber?: string;
    };

export function ThankYouPage() {
  const { state } = useLocation() as { state: ThankYouState | null };
  const { session } = useAuth();
  const [copied, setCopied] = useState(false);
  useDocumentTitle(state?.kind === 'purchase' ? 'Thank you for buying' : 'Download Billora');

  const chosen = platforms.find((p) => p.id === state?.platform) ?? platforms[0];
  const others = platforms.filter((p) => p.id !== chosen.id);
  const firstName = state?.name.split(' ')[0];

  const copy = async () => {
    if (!state?.key) return;
    try {
      await navigator.clipboard.writeText(state.key);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: key is still visible to copy by hand */
    }
  };

  return (
    <div className="page thanks">
      <div className="container thanks__inner">
        <Doodle name={state?.kind === 'purchase' ? 'key' : 'download'} className="thanks__doodle" />
        <h1 className="page__title">
          {state?.kind === 'purchase'
            ? `Thank you${firstName ? `, ${firstName}` : ''}. Billora is yours.`
            : state?.kind === 'trial'
              ? `Your 7-day trial is ready${firstName ? `, ${firstName}` : ''}.`
              : 'Download Billora'}
        </h1>
        <p className="page__lede">
          {state?.kind === 'purchase'
            ? `We’ve received ${formatINRWhole(state.amount)}. Download Billora and enter your licence key when prompted.`
            : state?.kind === 'trial'
              ? `Download Billora below. Your trial ends on ${new Date(state.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.`
              : 'Choose your device below. You’ll need a free trial or a licence key to start using Billora.'}
        </p>

        {state?.key && (
          <div className="keybox">
            <p className="keybox__label">{state.kind === 'purchase' ? 'Your licence key' : 'Your trial key'}</p>
            <div className="keybox__row">
              <code className="keybox__key">{state.key}</code>
              <button type="button" className="btn btn--outline btn--sm" onClick={copy}>
                {copied ? 'Copied' : 'Copy key'}
              </button>
            </div>
            {state.kind === 'purchase' && (
              <p className="keybox__meta tnum">
                Order {state.orderId}
                {state.invoiceNumber ? ` · Invoice ${state.invoiceNumber}` : ''}. Payment reference {state.reference}.
              </p>
            )}
            <p className="visually-hidden" aria-live="polite">
              {copied ? 'Key copied to clipboard.' : ''}
            </p>
          </div>
        )}

        <section className="dl" aria-labelledby="dl-title">
          <h2 id="dl-title" className="dl__title">
            {state ? `Download for ${chosen.name}` : 'Choose your device'}
          </h2>
          <a className="dl__main" href={getDownloadUrl(chosen.id)} download>
            <span>
              <strong>{chosen.actionLabel}</strong>
              <span className="dl__detail">{chosen.detail}</span>
            </span>
            <Doodle name="download" className="dl__icon" />
          </a>

          <h3 className="dl__other-title">Other devices</h3>
          <ul className="dl__list">
            {others.map((p) => (
              <li key={p.id}>
                <a href={getDownloadUrl(p.id)} download>
                  <strong>{p.name}</strong>
                  <span className="dl__detail">{p.detail}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="thanks__help">
          Need help installing? Write to <a href={`mailto:${company.supportEmail}`}>{company.supportEmail}</a> or call{' '}
          <a href={company.phoneHref}>{company.phoneDisplay}</a>.
        </p>
        <div className="thanks__actions">
          <Link to="/" className="btn btn--ghost">
            Back to home
          </Link>
          {session.authenticated && (
            <Link to={session.user?.role === 'admin' ? '/admin' : '/account'} className="btn btn--outline">
              {session.user?.role === 'admin' ? 'Open admin dashboard' : 'Go to my account'}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
