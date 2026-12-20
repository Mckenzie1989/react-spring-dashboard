// Admin: reachable only with the ADMIN role (route guard). Shows the feature-flag matrix
// evaluated with featureEnabled across every environment.

import { ENVIRONMENTS, FEATURE_FLAGS, featureEnabled, CURRENT_ENV } from '../config/featureFlags';

export function Admin() {
  const flags = Object.keys(FEATURE_FLAGS);
  return (
    <section>
      <h1>Admin</h1>
      <p className="muted">Current environment: <b>{CURRENT_ENV}</b>. A green cell means the flag is on in that environment.</p>
      <table className="flags">
        <thead>
          <tr><th>Flag</th>{ENVIRONMENTS.map((e) => <th key={e}>{e}</th>)}</tr>
        </thead>
        <tbody>
          {flags.map((f) => (
            <tr key={f}>
              <td>{f}</td>
              {ENVIRONMENTS.map((e) => (
                <td key={e} className={featureEnabled(f, e) ? 'on' : 'off'}>{featureEnabled(f, e) ? 'on' : '—'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
