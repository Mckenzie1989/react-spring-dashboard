// A single declarative config that drives BOTH the navbar render AND the route table.
// `roles`, when present, gates the entry via hasEntitlement. Identical in the Angular replica.

export interface NavNode {
  pageTitle: string;
  path: string;
  roles?: string[]; // when present, gated
  children?: NavNode[];
}

export const navbarConfig: NavNode[] = [
  { pageTitle: 'Dashboard', path: '/dashboard' },
  { pageTitle: 'Orders', path: '/orders', roles: ['OPS', 'FX_USER'] },
  { pageTitle: 'Admin', path: '/admin', roles: ['ADMIN'] },
];
