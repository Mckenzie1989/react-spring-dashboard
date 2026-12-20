// A SECOND context, holding the signed-in user and their entitlements. Demonstrates that
// multiple independent contexts are normal. In Angular this is simply a second service.
// The user is now loaded from the gateway (/api/user) after mount, instead of hard-coded.

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { UserDetails } from '../models/domain';
import { UserApi } from '../api/GlobalApi';

// Inert default until the real user arrives from the backend.
const LOADING_USER: UserDetails = { userId: '', displayName: '…', roles: [] };

const UserContext = createContext<UserDetails>(LOADING_USER);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDetails>(LOADING_USER);

  useEffect(() => {
    let active = true;
    UserApi.current().then((res) => {
      if (active && res.success) setUser(res.data);
    });
    return () => {
      active = false;
    };
  }, []);

  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
}

export const useUser = () => useContext(UserContext);
