// Global app state as a React Context (selectedAccount + confirmDialogOpen).
// In the Angular replica this becomes a `providedIn: 'root'` AppStore service with signals.

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_APP_STATE, type Account } from '../models/domain';

interface AppContextValue {
  selectedAccount: Account | null;
  confirmDialogOpen: boolean;
  selectAccount: (a: Account | null) => void;
  setConfirmDialogOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue>({
  ...DEFAULT_APP_STATE,
  selectAccount: () => {},
  setConfirmDialogOpen: () => {},
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(DEFAULT_APP_STATE.selectedAccount);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(DEFAULT_APP_STATE.confirmDialogOpen);

  const value = useMemo<AppContextValue>(
    () => ({ selectedAccount, confirmDialogOpen, selectAccount: setSelectedAccount, setConfirmDialogOpen }),
    [selectedAccount, confirmDialogOpen]
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
