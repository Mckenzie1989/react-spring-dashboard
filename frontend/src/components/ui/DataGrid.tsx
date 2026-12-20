// A generic data grid that demonstrates the THREE coexisting selection styles a real grid
// (e.g. AG-Grid) supports, plus pagination and a custom cell renderer — rebuilt in plain
// React/CSS so there's no grid-library license. The Angular replica mirrors this exactly.
//
//   selectionMode 'multiRow'  -> checkboxes + header "select all (filtered page)"
//   selectionMode 'singleRow' -> radio-style single pick, NO header checkbox
//   isRowSelectable(row)       -> conditional checkboxes (disabled rows cannot be picked)

import { useMemo, useState, type ReactNode } from 'react';

export interface ColumnDef<T> {
  field: keyof T & string;
  header: string;
  /** custom cell renderer, like AG-Grid cellRenderer */
  cell?: (row: T) => ReactNode;
  align?: 'start' | 'end';
}

export interface DataGridProps<T extends { id: string }> {
  rows: T[];
  columns: ColumnDef<T>[];
  selectionMode?: 'none' | 'singleRow' | 'multiRow';
  isRowSelectable?: (row: T) => boolean;
  pageSize?: number;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
}

export function DataGrid<T extends { id: string }>({
  rows, columns, selectionMode = 'none', isRowSelectable = () => true,
  pageSize = 10, selectedIds = [], onSelectionChange,
}: DataGridProps<T>) {
  const [page, setPage] = useState(0);
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageRows = rows.slice(page * pageSize, page * pageSize + pageSize);
  const selectablePageRows = pageRows.filter(isRowSelectable);
  const allPageSelected = selectablePageRows.length > 0 && selectablePageRows.every((r) => selected.has(r.id));

  const emit = (next: Set<string>) => onSelectionChange?.([...next]);

  const toggleRow = (row: T) => {
    if (!isRowSelectable(row)) return;
    if (selectionMode === 'singleRow') { emit(new Set([row.id])); return; }
    const next = new Set(selected);
    next.has(row.id) ? next.delete(row.id) : next.add(row.id);
    emit(next);
  };

  const toggleHeader = () => {
    const next = new Set(selected);
    if (allPageSelected) selectablePageRows.forEach((r) => next.delete(r.id));
    else selectablePageRows.forEach((r) => next.add(r.id));
    emit(next);
  };

  return (
    <div className="grid">
      <table>
        <thead>
          <tr>
            {selectionMode !== 'none' && (
              <th className="grid__gutter">
                {/* header checkbox only for multiRow — the v33 rule: no select-all for single select */}
                {selectionMode === 'multiRow' && (
                  <input type="checkbox" aria-label="Select all on page"
                         checked={allPageSelected} onChange={toggleHeader} />
                )}
              </th>
            )}
            {columns.map((c) => (
              <th key={c.field} style={{ textAlign: c.align ?? 'start' }}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pageRows.map((row) => {
            const selectable = isRowSelectable(row);
            return (
              <tr key={row.id} className={selected.has(row.id) ? 'is-selected' : ''}>
                {selectionMode !== 'none' && (
                  <td className="grid__gutter">
                    <input
                      type={selectionMode === 'singleRow' ? 'radio' : 'checkbox'}
                      name="grid-select"
                      disabled={!selectable}
                      checked={selected.has(row.id)}
                      onChange={() => toggleRow(row)}
                      aria-label={`Select ${row.id}`}
                    />
                  </td>
                )}
                {columns.map((c) => (
                  <td key={c.field} style={{ textAlign: c.align ?? 'start' }}>
                    {c.cell ? c.cell(row) : String(row[c.field])}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="grid__pager">
        <button disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Prev</button>
        <span>Page {page + 1} of {totalPages}</span>
        <button disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>Next</button>
        <span className="grid__count">{selected.size} selected · {rows.length} rows</span>
      </div>
    </div>
  );
}
