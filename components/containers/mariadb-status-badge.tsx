'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { containersService } from '@/services/containers.service';
import { useToast } from '@/hooks/use-toast';
import { useContainerActions } from './containers-data-table';

interface MariaDBStatusBadgeProps {
  containerId: string;
  mariadbStatus: string;
}

export function MariaDBStatusBadge({ containerId, mariadbStatus }: MariaDBStatusBadgeProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { updateContainerStatus } = useContainerActions();

  const handleClick = async () => {
    try {
      setLoading(true);
      const result = await containersService.healthCheck(containerId);
      
      if (result.success && result.data) {
        toast({
          title: 'Health Check Exitoso',
          description: `MariaDB ${result.data.version || 'healthy'}`,
        });
      } else {
        toast({
          title: 'Health Check Fallido',
          description: result.message || 'No se pudo obtener el estado de salud',
          variant: 'destructive',
        });
      }
      
      await updateContainerStatus(containerId);
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: (error as Error).message || 'Error al verificar salud',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = () => {
    switch (mariadbStatus) {
      case 'healthy':
        return 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900 dark:text-green-300';
      case 'unhealthy':
        return 'bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900 dark:text-red-300';
      case 'unknown':
        return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  return (
    <Badge
      className={`cursor-pointer transition-opacity ${getStatusStyle()}`}
      onClick={handleClick}
      title="Click para verificar estado de MariaDB"
    >
      {loading ? (
        <span className="flex items-center gap-1">
          <Loader2 className="h-3 w-3 animate-spin" />
          Verificando...
        </span>
      ) : (
        mariadbStatus
      )}
    </Badge>
  );
}
