import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDownloadUrl } from '../api';
import { platforms } from '../content/platforms';
import { formatDateTime, formatINRWhole } from '../lib/format';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { LoginForm } from '../components/forms/LoginForm';
import '../components/forms/forms.css';
import './pages.css';

export function AccountPage() {
  useDocumentTitle('My Account');
  const navigate = useNavigate();
  const { session, loading, signOut } = useAuth();
  const [copiedKey, setCopiedKey] = useState(false);

  const copyKey = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      /* ignore clipboard error */
    }
  };

  if (loading) {
    return (
      <div className="page account">
        <div className="container">
          <h1 className="page__title">My Account</h1>
          <p className="page__lede">Loading your account details…</p>
        </div>
      </div>
    );
  }

  if (!session.authenticated || !session.user) {
    return (
      <div className="page account">
        <div className="container">
          <div className="account__login-card">
            <h1 className="page__title">Customer Account</h1>
            <p className="page__lede">Log in to view your Billora licence key, trial status, invoices and downloads.</p>
            <div className="account__login-box">
              <LoginForm />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { user, trial, orders } = session;
  const activeKey = user.licenceKey || user.trialKey || trial?.trialKey || null;
  const isLifetime = user.licence === 'active';
  const daysLeft =
    user.trialExpiresAt && !isLifetime
      ? Math.max(0, Math.ceil((new Date(user.trialExpiresAt).getTime() - Date.now()) / 86_400_000))
      : null;

  return (
    <div className="page account">
      <div className="container account__inner">
        <div className="admin__head">
          <div>
            <h1 className="page__title">Welcome, {user.name}</h1>
            <p className="page__lede">
              {user.businessName ? `${user.businessName} · ` : ''}
              {user.email}
            </p>
          </div>
          <div className="admin__head-actions">
            {user.role === 'admin' && (
              <Link to="/admin" className="btn btn--outline btn--sm">
                Admin dashboard
              </Link>
            )}
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={async () => {
                await signOut();
                navigate('/');
              }}
            >
              Log out
            </button>
          </div>
        </div>

        <section className="account__grid" aria-label="Licence summary">
          <div className="keybox">
            <p className="keybox__label">
              {isLifetime
                ? 'Active Lifetime Licence'
                : user.licence === 'trial'
                  ? `7-Day Free Trial (${daysLeft ?? 0} day${daysLeft === 1 ? '' : 's'} left)`
                  : 'No active licence'}
            </p>
            {activeKey ? (
              <>
                <div className="keybox__row">
                  <code className="keybox__key">{activeKey}</code>
                  <button type="button" className="btn btn--outline btn--sm" onClick={() => copyKey(activeKey)}>
                    {copiedKey ? 'Copied' : 'Copy key'}
                  </button>
                </div>
                {user.trialExpiresAt && !isLifetime && (
                  <p className="keybox__meta tnum">
                    Trial expires on {new Date(user.trialExpiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.
                  </p>
                )}
              </>
            ) : (
              <p className="keybox__meta">
                Start a <Link to="/#trial">7-day free trial</Link> or <Link to="/#buy">buy a lifetime licence</Link> to get your key.
              </p>
            )}
          </div>
        </section>

        <section className="dl" aria-labelledby="account-dl-title">
          <h2 id="account-dl-title" className="dl__title">
            Downloads
          </h2>
          <ul className="dl__list">
            {platforms.map((p) => (
              <li key={p.id}>
                <a href={getDownloadUrl(p.id)} download>
                  <strong>{p.name}</strong>
                  <span className="dl__detail">{p.detail}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="account__orders" aria-labelledby="account-orders-title">
          <h2 id="account-orders-title" className="dl__title">
            Order &amp; Invoice History
          </h2>
          {orders.length === 0 ? (
            <p className="thanks__help">
              No purchases yet. Ready to upgrade? <Link to="/#buy">Buy your Billora lifetime licence</Link>.
            </p>
          ) : (
            <div className="admin__table-wrap" tabIndex={0}>
              <table className="admin__table">
                <thead>
                  <tr>
                    <th scope="col">Order</th>
                    <th scope="col">Invoice</th>
                    <th scope="col">Business</th>
                    <th scope="col" className="admin__num">
                      Amount
                    </th>
                    <th scope="col">Date</th>
                    <th scope="col">Reference</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="tnum">{o.id}</td>
                      <td className="tnum">{o.invoiceNumber ?? '—'}</td>
                      <td>{o.businessName}</td>
                      <td className="tnum admin__num">{formatINRWhole(o.amount)}</td>
                      <td className="tnum">{formatDateTime(o.createdAt)}</td>
                      <td className="tnum">{o.reference}</td>
                      <td>
                        <span className={`pill pill--${o.status}`}>{o.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
