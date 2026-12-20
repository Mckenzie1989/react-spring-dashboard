// Feature flags: an ordered Environments list + a flags record + a featureEnabled(key, env)
// comparator. Identical logic in the Angular replica.

export type Environment = 'LOCAL' | 'DEV' | 'UAT' | 'PROD';

// Ordered lowest -> highest. A flag on at DEV is also on in UAT and PROD.
export const ENVIRONMENTS: Environment[] = ['LOCAL', 'DEV', 'UAT', 'PROD'];

// For each flag, the lowest environment at which it switches on.
export const FEATURE_FLAGS: Record<string, Environment> = {
  showAdminArea: 'LOCAL',
  liveAutoRefresh: 'LOCAL',
  experimentalChartDrill: 'DEV',
  bulkApprove: 'UAT',
};

export function featureEnabled(key: string, env: Environment): boolean {
  const turnOnAt = FEATURE_FLAGS[key];
  if (!turnOnAt) return false;
  return ENVIRONMENTS.indexOf(env) >= ENVIRONMENTS.indexOf(turnOnAt);
}

export const CURRENT_ENV: Environment = 'DEV';
