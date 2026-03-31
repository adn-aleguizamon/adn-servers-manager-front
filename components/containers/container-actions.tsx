'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2, FileEdit, Trash2 } from 'lucide-react';
import { containersService } from '@/services/containers.service';
import { useToast } from '@/hooks/use-toast';
import { useContainerActions } from './containers-data-table';

interface ContainerActionsProps {
  containerId: string;
  containerName: string;
}

export function ContainerActions({ containerId, containerName }: ContainerActionsProps) {
  const { toast } = useToast();
  const { updateContainerStatus } = useContainerActions();
  const [loading, setLoading] = useState<string | null>(null);

  const handleUpdateConfig = async () => {
    try {
      setLoading('config');
      const result = await containersService.updateConfig(containerId);
      toast({
        title: 'Éxito',
        description: result.message || 'Configuración actualizada correctamente',
      });
      await updateContainerStatus(containerId);
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: (error as Error).message || 'Error al actualizar configuración',
        variant: 'destructive',
      });
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`¿Estás seguro de eliminar el contenedor ${containerName}? Esta acción solo lo eliminará de la base de datos, no del servidor remoto.`)) {
      return;
    }

    try {
      setLoading('delete');
      const result = await containersService.delete(containerId);
      if (result.success) {
        toast({
          title: 'Contenedor Eliminado',
          description: result.message || 'El contenedor ha sido eliminado de la base de datos',
        });
        window.location.reload();
      } else {
        toast({
          title: 'Error al Eliminar',
          description: 'No se pudo eliminar el contenedor',
          variant: 'destructive',
        });
      }
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: (error as Error).message || 'Error al eliminar contenedor',
        variant: 'destructive',
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <>
      <div className="flex gap-2">
        <Button
          variant="ghost"
          size="sm"
          title="Actualizar my.cnf"
          onClick={handleUpdateConfig}
          disabled={loading !== null}
        >
          {loading === 'config' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileEdit className="h-4 w-4" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          title="Eliminar contenedor de BD"
          onClick={handleDelete}
          disabled={loading !== null}
        >
          {loading === 'delete' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4 text-destructive" />
          )}
        </Button>
      </div>
    </>
  );
}
