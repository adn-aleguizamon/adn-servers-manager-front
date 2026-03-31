'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { containersService } from '@/services/containers.service';
import { useToast } from '@/hooks/use-toast';
import { useContainerActions } from './containers-data-table';

interface StatusBadgeProps {
  containerId: string;
  status: string;
}

export function StatusBadge({ containerId, status }: StatusBadgeProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { updateContainerStatus } = useContainerActions();

  const handleClick = async () => {
    try {
      setLoading(true);
      const result = await containersService.ping(containerId);
      
      if (result.success) {
        toast({
          title: 'Ping Exitoso',
          description: `Container ${result.status || 'responding'}`,
        });
      } else {
        if (result.error === 'Agent not available') {
          toast({
            title: 'Agente No Disponible',
            description: 'No se puede conectar al agente.',
            variant: 'destructive',
          });
        } else if (result.error === 'Container not found') {
          toast({
            title: 'Contenedor Detenido',
            description: 'El contenedor no está corriendo',
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Ping Fallido',
            description: result.message || 'El contenedor no responde',
            variant: 'destructive',
          });
        }
      }
      
      await updateContainerStatus(containerId);
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: (error as Error).message || 'Error al hacer ping',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const variant = status === 'running' ? 'default' : status === 'stopped' ? 'secondary' : 'destructive';

  return (
    <Badge
      variant={variant}
      className="cursor-pointer hover:opacity-80 transition-opacity"
      onClick={handleClick}
      title="Click para verificar estado"
    >
      {loading ? (
        <span className="flex items-center gap-1">
          <Loader2 className="h-3 w-3 animate-spin" />
          Verificando...
        </span>
      ) : (
        status
      )}
    </Badge>
  );
}
