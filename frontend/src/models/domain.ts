// Generic domain + context contracts (plain TypeScript, framework-free).
// These files are IDENTICAL in the Angular replica — the type layer ports verbatim.

export type OrderStatus = 'NEW' | 'APPROVED' | 'PROCESSING' | 'PAID' | 'FAILED' | 'LOCKED';

export interface Order {
  id: string;
  customer: string;
  amount: number;
  currency: 'USD' | 'GBP' | 'EUR';
  status: OrderStatus;
  updatedAt: string;
}

export interface Account {
  id: string;
  name: string;
}

export interface UserDetails {
  userId: string;
  displayName: string;
  roles: string[]; // e.g. ['OPS', 'FX_USER', 'ADMIN']
}

/** Generic typed response wrapper (React `GetResponse<T>` / Angular `ApiResponse<T>`). */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

/** Interface-first "context contract": the shape shared app state must satisfy. */
export interface AppState {
  selectedAccount: Account | null;
  confirmDialogOpen: boolean;
}

/** Inert default implementation handed to createContext / the Angular store defaults. */
export const DEFAULT_APP_STATE: AppState = {
  selectedAccount: null,
  confirmDialogOpen: false,
};
