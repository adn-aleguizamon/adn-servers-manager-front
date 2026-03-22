'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/data-table';
import { containersColumns } from './containers-columns';
import { containersService, MariaDBContainer } from '@/services/containers.service';
import { RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function ContainersDataTable() {
  const [containers, setContainers] = useState<MariaDBContainer[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadContainers();
  }, []);

  const loadContainers = async () => {
    try {
      const response = await containersService.getAll();
      setContainers(response.data);
    } catch (error: any) {
      console.error('Failed to load containers:', error);
      toast({
        title: 'Error',
        description: error.message || 'Error al cargar contenedores',
        variant: 'destructive',
      });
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
