// Entry point: createRoot, conditional BaseApi.init(), BrowserRouter, the provider tree, and
// root-level floating widgets (toast host + confirm modal) that survive navigation.
// The Angular replica does the equivalent in main.ts + app.config.ts + the root App template.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { BaseApi } from './api/GlobalApi';
import { UserProvider } from './state/UserContext';
import { AppProvider } from './state/AppContext';
import { ToastProvider } from './components/ui/Toast';
import { ConfirmProvider } from './components/ui/ConfirmModal';
import { setTheme } from './theme';
import './styles.css';

setTheme('dark');          // default theme class on <html>
BaseApi.init();            // one-time API bootstrap (conditional in a real app)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <UserProvider>
        <AppProvider>
          <ToastProvider>
            <ConfirmProvider>
              <App />
            </ConfirmProvider>
          </ToastProvider>
        </AppProvider>
      </UserProvider>
    </BrowserRouter>
  </StrictMode>
);
