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

  const variant = mariadbStatus === 'healthy' ? 'default' : mariadbStatus === 'unhealthy' ? 'destructive' : 'secondary';

  return (
    <Badge
      variant={variant}
      className="cursor-pointer hover:opacity-80 transition-opacity"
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
