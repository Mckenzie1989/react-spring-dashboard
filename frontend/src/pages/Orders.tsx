// Orders: the typed API layer, the data grid with all three selection styles, a status cell
// renderer, chart click-to-drill filtering the grid, and a feature-flagged bulk action wired
// through the promise-confirm + toast.

import { useEffect, useMemo, useState } from 'react';
import { OrdersApi } from '../api/GlobalApi';
import { DataGrid, type ColumnDef } from '../components/ui/DataGrid';
import { MiniChart } from '../components/ui/MiniChart';
import { Button } from '../components/ui/Button';
import { useConfirm } from '../components/ui/ConfirmModal';
import { useToast } from '../components/ui/Toast';
import { featureEnabled, CURRENT_ENV } from '../config/featureFlags';
import type { Order } from '../models/domain';

const columns: ColumnDef<Order>[] = [
  { field: 'id', header: 'Order' },
  { field: 'customer', header: 'Customer' },
  { field: 'amount', header: 'Amount', align: 'end', cell: (o) => `${o.amount.toFixed(2)} ${o.currency}` },
  { field: 'status', header: 'Status', cell: (o) => <span className={`badge badge--${o.status.toLowerCase()}`}>{o.status}</span> },
];

export function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [mode, setMode] = useState<'multiRow' | 'singleRow'>('multiRow');
  const [selected, setSelected] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { confirm } = useConfirm();
  const toast = useToast();

  const reload = async () => setOrders((await OrdersApi.list()).data);
  useEffect(() => { reload(); }, []);

  const chart = useMemo(() => {
    const c: Record<string, number> = {};
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return Object.entries(c).map(([label, value]) => ({ label, value }));
  }, [orders]);

  const visibleRows = statusFilter ? orders.filter((o) => o.status === statusFilter) : orders;
  const canBulk = featureEnabled('bulkApprove', CURRENT_ENV);

  const bulkApprove = async () => {
    const ok = await confirm(`Approve ${selected.length} selected order(s)?`);
    if (!ok) return;
    setBusy(true);
    const n = (await OrdersApi.approve(selected)).data;
    setBusy(false);
    setSelected([]);
    await reload();
    toast.push('success', `Approved ${n} order(s).`);
  };

  return (
    <section>
      <h1>Orders</h1>

      <div className="widget">
        <h2>By status <small className="muted">(click a bar to filter the grid)</small></h2>
        <MiniChart data={chart} onBarClick={(d) => setStatusFilter((s) => (s === d.label ? null : d.label))} />
        {statusFilter && <p className="muted">Filtered to <b>{statusFilter}</b> — <button className="linkbtn" onClick={() => setStatusFilter(null)}>clear</button></p>}
      </div>

      <div className="toolbar">
        <label>Selection:&nbsp;
          <select value={mode} onChange={(e) => { setMode(e.target.value as 'multiRow' | 'singleRow'); setSelected([]); }}>
            <option value="multiRow">multiRow (checkboxes + select-all)</option>
            <option value="singleRow">singleRow (no header checkbox)</option>
          </select>
        </label>
        <span className="muted">LOCKED rows are not selectable (isRowSelectable).</span>
        <div className="toolbar__spacer" />
        {canBulk
          ? <Button variant="primary" loading={busy} disabled={selected.length === 0} onClick={bulkApprove}>Bulk approve</Button>
          : <span className="muted tiny">Bulk approve is off in {CURRENT_ENV} (feature flag).</span>}
      </div>

      <DataGrid
        rows={visibleRows}
        columns={columns}
        selectionMode={mode}
        isRowSelectable={(o) => o.status !== 'LOCKED'}
        selectedIds={selected}
        onSelectionChange={setSelected}
        pageSize={10}
      />
    </section>
  );
}
