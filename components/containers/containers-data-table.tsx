'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/data-table';
import { containersColumns } from './containers-columns';
import { RefreshCw } from 'lucide-react';

export function ContainersDataTable() {
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContainers();
  }, []);

  const loadContainers = async () => {
    try {
      // TODO: Implementar llamada al servicio
      setContainers([]);
    } catch (error: any) {
      console.error('Failed to load containers:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <DataTable
      columns={containersColumns}
      data={containers}
      searchKey="clientName"
      searchPlaceholder="Buscar por cliente..."
    />
  );
}
