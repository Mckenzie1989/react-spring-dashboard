import { Link } from 'react-router-dom';

export function Denied() {
  return (
    <section>
      <h1>Access denied</h1>
      <p className="muted">You don't hold the role required for that page.</p>
      <Link to="/dashboard">Back to dashboard</Link>
    </section>
  );
}
