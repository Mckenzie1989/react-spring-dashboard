// Entitlement check: does the user hold any of the required roles?
// `rolesToCheck` empty/undefined => open to everyone. Identical in the Angular replica.

export function hasEntitlement(userRoles: string[], rolesToCheck?: string[]): boolean {
  if (!rolesToCheck || rolesToCheck.length === 0) return true;
  return rolesToCheck.some((r) => userRoles.includes(r));
}
