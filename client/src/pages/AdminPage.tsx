import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { fetchOrders, fetchTrials, login, updateTrialStatus } from '../api';
import type { OrderRecord, TrialRecord } from '../api/types';
import { platforms } from '../content/platforms';
import { useAuth } from '../hooks/useAuth';
import { formatDateTime, formatINRWhole } from '../lib/format';
import { checkEmail, type Errors } from '../lib/validation';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { TextField } from '../components/ui/Field';
import './pages.css';
import '../components/forms/forms.css';

type View = 'trials' | 'orders';

function toCsv(rows: Record<string, unknown>[]) {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [headers.join(','), ...rows.map((r) => headers.map((h) => esc(r[h])).join(','))].join('\n');
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const platformName = (id: string) => platforms.find((p) => p.id === id)?.name ?? id;

export function AdminPage() {
  useDocumentTitle('Admin');
  const { session, loading: authLoading, refreshSession, signOut } = useAuth();
  const [view, setView] = useState<View>('trials');
  const [trials, setTrials] = useState<TrialRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginErrors, setLoginErrors] = useState<Errors<'email' | 'password'>>({});
  const [signingIn, setSigningIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  const isAdmin = session.authenticated && session.user?.role === 'admin';

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [t, o] = await Promise.all([fetchTrials(), fetchOrders()]);
      setTrials(t);
      setOrders(o);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load admin records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void loadData();
    }
  }, [isAdmin, loadData]);

  const onAdminLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found: Errors<'email' | 'password'> = {
      email: checkEmail(email),
      password: password ? undefined : 'Enter your admin password.',
    };
    setLoginErrors(found);
    if (Object.values(found).some(Boolean)) return;

    setSigningIn(true);
    setLoginError('');
    try {
      const user = await login({ email: email.trim(), password });
      await refreshSession();
      if (user.role !== 'admin') {
        setLoginError('This account does not have admin privileges.');
      }
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setSigningIn(false);
    }
  };

  const onTrialStatusChange = async (id: string, status: TrialRecord['status']) => {
    try {
      const updated = await updateTrialStatus(id, status);
      setTrials((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to update trial status.');
    }
  };

  const q = query.trim().toLowerCase();
  const shownTrials = useMemo(
    () => trials.filter((t) => !q || [t.name, t.email, t.phone, t.businessName, t.state, t.id].some((v) => v.toLowerCase().includes(q))),
    [trials, q],
  );
  const shownOrders = useMemo(
    () => orders.filter((o) => !q || [o.name, o.email, o.businessName, o.id, o.reference].some((v) => v.toLowerCase().includes(q))),
    [orders, q],
  );

  if (authLoading) {
    return (
      <div className="page admin">
        <div className="container">
          <h1 className="page__title admin__title">Admin</h1>
          <p className="page__lede">Checking admin session…</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="page admin">
        <div className="container">
          <div className="admin__gate">
            <h1 className="page__title admin__title">Admin sign in</h1>
            <p className="page__lede">Sign in with your administrator credentials to view trial sign-ups and orders.</p>
            {session.authenticated && session.user?.role !== 'admin' && (
              <p className="form-alert form-alert--error" role="alert">
                Currently logged in as customer ({session.user?.email}). Sign out or log in with an admin account below.
              </p>
            )}
            <form className="form form--narrow admin__login-form" noValidate onSubmit={onAdminLogin}>
              <div className="form__stack">
                <TextField label="Admin email" type="email" name="adminEmail" autoComplete="email" value={email} error={loginErrors.email} onChange={(e) => setEmail(e.target.value)} />
                <TextField label="Password" type="password" name="adminPassword" autoComplete="current-password" value={password} error={loginErrors.password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              {loginError && (
                <p className="form-alert form-alert--error" role="alert">
                  {loginError}
                </p>
              )}
              <div className="form__actions">
                <button type="submit" className="btn btn--solid btn--lg" disabled={signingIn}>
                  {signingIn && <span className="spinner" aria-hidden="true" />}
                  {signingIn ? 'Signing in…' : 'Sign in to Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Active trials', value: trials.filter((t) => t.status === 'active').length },
    { label: 'Trials converted', value: trials.filter((t) => t.status === 'converted').length },
    { label: 'Paid orders', value: orders.filter((o) => o.status === 'paid').length },
    { label: 'Revenue', value: formatINRWhole(orders.filter((o) => o.status === 'paid').reduce((s, o) => s + o.amount, 0)) },
  ];

  return (
    <div className="page admin">
      <div className="container">
        <div className="admin__head">
          <div>
            <h1 className="page__title admin__title">Admin</h1>
            <p className="admin__sub">Signed in as {session.user?.email}</p>
          </div>
          <div className="admin__head-actions">
            <button type="button" className="btn btn--outline btn--sm" disabled={loading} onClick={() => void loadData()}>
              Refresh
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => void signOut()}>
              Log out
            </button>
          </div>
        </div>

        {loadError && (
          <p className="form-alert form-alert--error" role="alert">
            {loadError}
          </p>
        )}

        <dl className="admin__stats tnum">
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{loading ? '…' : s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="admin__bar">
          <div className="admin__switch" role="group" aria-label="Show">
            <button type="button" aria-pressed={view === 'trials'} onClick={() => setView('trials')}>
              Trial sign-ups ({trials.length})
            </button>
            <button type="button" aria-pressed={view === 'orders'} onClick={() => setView('orders')}>
              Orders ({orders.length})
            </button>
          </div>
          <label className="admin__search">
            <span className="visually-hidden">Search</span>
            <input className="field__control" type="search" placeholder="Search name, email, business…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() =>
              view === 'trials'
                ? download('billora-trials.csv', toCsv(shownTrials as unknown as Record<string, unknown>[]))
                : download('billora-orders.csv', toCsv(shownOrders as unknown as Record<string, unknown>[]))
            }
          >
            Export CSV
          </button>
        </div>

        <div className="admin__table-wrap" tabIndex={0} role="region" aria-label={view === 'trials' ? 'Trial sign-ups table' : 'Orders table'}>
          {view === 'trials' ? (
            <table className="admin__table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Name</th>
                  <th scope="col">Business</th>
                  <th scope="col">Contact</th>
                  <th scope="col">State</th>
                  <th scope="col">Device</th>
                  <th scope="col">Started</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {shownTrials.map((t) => (
                  <tr key={t.id}>
                    <td className="tnum">
                      {t.id}
                      {t.trialKey && <span className="admin__sub">{t.trialKey}</span>}
                    </td>
                    <td>{t.name}</td>
                    <td>
                      {t.businessName}
                      <span className="admin__sub">{t.businessType}</span>
                    </td>
                    <td>
                      {t.email}
                      <span className="admin__sub tnum">{t.phone}</span>
                    </td>
                    <td>{t.state}</td>
                    <td>{platformName(t.platform)}</td>
                    <td className="tnum">{formatDateTime(t.startedAt)}</td>
                    <td>
                      <select
                        aria-label={`Status for ${t.name}`}
                        className={`admin__status-select pill pill--${t.status}`}
                        value={t.status}
                        onChange={(e) => void onTrialStatusChange(t.id, e.target.value as TrialRecord['status'])}
                      >
                        <option value="active">active</option>
                        <option value="converted">converted</option>
                        <option value="expired">expired</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="admin__table">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Name</th>
                  <th scope="col">Business</th>
                  <th scope="col">Email</th>
                  <th scope="col" className="admin__num">
                    Amount
                  </th>
                  <th scope="col">Date</th>
                  <th scope="col">Payment ref.</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {shownOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="tnum">
                      {o.id}
                      {o.licenceKey && <span className="admin__sub">{o.licenceKey}</span>}
                    </td>
                    <td>{o.name}</td>
                    <td>{o.businessName}</td>
                    <td>{o.email}</td>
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
          )}
          {!loading && (view === 'trials' ? shownTrials : shownOrders).length === 0 && (
            <p className="admin__empty">
              {query ? `No rows match “${query}”. Clear the search to see everything.` : 'No records yet.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
