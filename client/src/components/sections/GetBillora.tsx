import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { TrialForm } from '../forms/TrialForm';
import { PurchaseForm } from '../forms/PurchaseForm';
import { LoginForm } from '../forms/LoginForm';
import '../forms/forms.css';

/**
 * The "do something" area at the bottom of the page: free trial, purchase and log in.
 * Any link to /#trial, /#buy or /#login opens the matching tab and scrolls here
 * (scrolling is handled by ScrollManager in App.tsx).
 */
export type TabId = 'trial' | 'buy' | 'login';
export const TAB_HASHES: TabId[] = ['trial', 'buy', 'login'];

const tabs: { id: TabId; label: string }[] = [
  { id: 'trial', label: 'Start free trial' },
  { id: 'buy', label: 'Buy licence' },
  { id: 'login', label: 'Log in' },
];

export function GetBillora() {
  const location = useLocation();
  const [active, setActive] = useState<TabId>('trial');
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({ trial: null, buy: null, login: null });

  useEffect(() => {
    const hash = location.hash.replace('#', '').split('?')[0] as TabId;
    if (TAB_HASHES.includes(hash)) setActive(hash);
  }, [location.key, location.hash]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.id === active);
    let next = i;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;
    e.preventDefault();
    setActive(tabs[next].id);
    tabRefs.current[tabs[next].id]?.focus();
  };

  return (
    <section id="get-billora" className="section get" aria-labelledby="get-title">
      <div className="container get__inner">
        <div className="section-head get__head">
          <h2 id="get-title">Get Billora</h2>
          <p>Start with a free week, buy when you are ready, or log in to your account.</p>
        </div>

        <div className="get__card">
          <div className="tabs" role="tablist" aria-label="Get Billora" onKeyDown={onKeyDown}>
            {tabs.map((t) => (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[t.id] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={active === t.id}
                aria-controls={`panel-${t.id}`}
                tabIndex={active === t.id ? 0 : -1}
                className="tabs__tab"
                onClick={() => setActive(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tabs.map((t) => (
            <div
              key={t.id}
              role="tabpanel"
              id={`panel-${t.id}`}
              aria-labelledby={`tab-${t.id}`}
              hidden={active !== t.id}
              className="tabs__panel"
              tabIndex={0}
            >
              {t.id === 'trial' && <TrialForm />}
              {t.id === 'buy' && <PurchaseForm />}
              {t.id === 'login' && <LoginForm />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
