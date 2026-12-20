// Dashboard: polling "last updated" (useAutoRefresh), a ResizeObserver-driven CSS var on a
// widget, derived status counts, and the click-to-drill chart navigating to Orders.

import { useNavigate } from 'react-router-dom';
import { OrdersApi } from '../api/GlobalApi';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { useResizeCssVar } from '../hooks/useResizeCssVar';
import { featureEnabled, CURRENT_ENV } from '../config/featureFlags';
import { MiniChart } from '../components/ui/MiniChart';
import type { Order } from '../models/domain';

function countByStatus(orders: Order[]) {
  const counts: Record<string, number> = {};
  for (const o of orders) counts[o.status] = (counts[o.status] ?? 0) + 1;
  return Object.entries(counts).map(([label, value]) => ({ label, value }));
}

export function Dashboard() {
  const navigate = useNavigate();
  const widgetRef = useResizeCssVar<HTMLDivElement>('--w');
  const live = featureEnabled('liveAutoRefresh', CURRENT_ENV);
  const { data, lastRefresh } = useAutoRefresh(
    async () => (await OrdersApi.list()).data,
    live ? 5000 : 10000
  );

  const orders = data ?? [];
  const chart = countByStatus(orders);
  const total = orders.length;
  const paid = orders.filter((o) => o.status === 'PAID').length;
  const failed = orders.filter((o) => o.status === 'FAILED').length;

  return (
    <section>
      <h1>Dashboard</h1>
      <p className="muted">
        {lastRefresh ? `Last updated ${lastRefresh.toLocaleTimeString()}` : 'Loading…'}
        {live && ' · auto-refresh on'}
      </p>

      <div className="tiles">
        <div className="tile"><b>{total}</b><span>orders</span></div>
        <div className="tile"><b>{paid}</b><span>paid</span></div>
        <div className="tile"><b>{failed}</b><span>failed</span></div>
      </div>

      <div className="widget" ref={widgetRef}>
        <h2>Orders by status <small className="muted">(click a bar to drill into Orders)</small></h2>
        <MiniChart data={chart} onBarClick={() => navigate('/orders')} />
        <p className="muted tiny">This widget writes its own width to a CSS var via ResizeObserver: <code>--w</code>.</p>
      </div>
    </section>
  );
}
