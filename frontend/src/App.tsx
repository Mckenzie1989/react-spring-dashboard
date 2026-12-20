// Config-driven <Routes>: the SAME navbarConfig that renders the navbar also generates routes,
// each gated one wrapped in a role guard that redirects to /denied. Mirrors the Angular replica,
// where the routes array is generated from the same config and a canActivate guard does the check.

import { Navigate, Route, Routes } from 'react-router-dom';
import type { JSX } from 'react';
import { Navbar } from './components/Navbar';
import { navbarConfig } from './config/navbarConfig';
import { useUser } from './state/UserContext';
import { hasEntitlement } from './util/auth';
import { Dashboard } from './pages/Dashboard';
import { Orders } from './pages/Orders';
import { Admin } from './pages/Admin';
import { Denied } from './pages/Denied';

// path -> component registry (keeps the config declarative and framework-agnostic)
const PAGES: Record<string, JSX.Element> = {
  '/dashboard': <Dashboard />,
  '/orders': <Orders />,
  '/admin': <Admin />,
};

function RequireRole({ roles, children }: { roles?: string[]; children: JSX.Element }) {
  const user = useUser();
  return hasEntitlement(user.roles, roles) ? children : <Navigate to="/denied" replace />;
}

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="app__main">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          {navbarConfig.map((n) => (
            <Route key={n.path} path={n.path}
                   element={<RequireRole roles={n.roles}>{PAGES[n.path]}</RequireRole>} />
          ))}
          <Route path="/denied" element={<Denied />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}
