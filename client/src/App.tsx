import { useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { WhatsAppButton } from './components/layout/WhatsAppButton';
import { TAB_HASHES, type TabId } from './components/sections/GetBillora';
import { HomePage } from './pages/HomePage';
import { ThankYouPage } from './pages/ThankYouPage';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

/**
 * Scrolls to #section on every navigation (also when the same link is clicked twice).
 * #trial, #buy and #login all scroll to the Get Billora section.
 */
function ScrollManager() {
  const { hash, key, pathname } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    const rawId = hash.slice(1).split('?')[0];
    const targetId = TAB_HASHES.includes(rawId as TabId) ? 'get-billora' : rawId;
    requestAnimationFrame(() => {
      const el = document.getElementById(targetId);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (TAB_HASHES.includes(rawId as TabId)) {
        document.getElementById(`tab-${rawId}`)?.focus({ preventScroll: true });
      }
    });
  }, [hash, key, pathname]);
  return null;
}

function Layout() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollManager />
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="thank-you" element={<ThankYouPage />} />
            <Route path="account" element={<AccountPage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="privacy" element={<LegalPage slug="privacy" />} />
            <Route path="terms" element={<LegalPage slug="terms" />} />
            <Route path="refund" element={<LegalPage slug="refund" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
