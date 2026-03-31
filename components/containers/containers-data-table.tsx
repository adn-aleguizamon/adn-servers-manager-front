'use client';

import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { DataTable } from '@/components/ui/data-table';
import { containersColumns } from './containers-columns';
import { containersService, MariaDBContainer } from '@/services/containers.service';
import { RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ContainerActionsContextType {
  updateContainerStatus: (containerId: string) => Promise<void>;
}

const ContainerActionsContext = createContext<ContainerActionsContextType | null>(null);

export const useContainerActions = () => {
  const context = useContext(ContainerActionsContext);
  if (!context) {
    throw new Error('useContainerActions must be used within ContainerActionsProvider');
  }
  return context;
};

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

  const updateContainerStatus = useCallback(async (containerId: string) => {
    try {
      // Obtener el contenedor actualizado del servidor
      const response = await containersService.getAll();
      const updatedContainer = response.data.find((c: MariaDBContainer) => c.id === containerId);
      
      if (updatedContainer) {
        // Actualizar solo el contenedor específico en el estado
        setContainers(prevContainers => 
          prevContainers.map(container => 
            container.id === containerId ? updatedContainer : container
          )
        );
      }
    } catch (error) {
      console.error('Failed to update container status:', error);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <ContainerActionsContext.Provider value={{ updateContainerStatus }}>
      <DataTable
        columns={containersColumns}
        data={containers}
        searchKey="clientName"
        searchPlaceholder="Buscar por cliente..."
      />
    </ContainerActionsContext.Provider>
  );
}
