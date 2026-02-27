'use client';

import { ExecutionHistoryTable } from './execution-history-table';

export function ExecutionList() {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Historial de ejecuciones</h2>
      <ExecutionHistoryTable />
    </div>
  );
}
