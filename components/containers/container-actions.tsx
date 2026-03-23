'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Activity, RefreshCw, FileEdit, Loader2 } from 'lucide-react';
import { containersService } from '@/services/containers.service';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ContainerActionsProps {
  containerId: string;
  containerName: string;
  onRefresh?: () => void;
}

export function ContainerActions({ containerId, containerName, onRefresh }: ContainerActionsProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState<string | null>(null);
  const [healthData, setHealthData] = useState<any>(null);
  const [showHealthDialog, setShowHealthDialog] = useState(false);

  const handleUpdateConfig = async () => {
    try {
      setLoading('config');
      const result = await containersService.updateConfig(containerId);
      toast({
        title: 'Éxito',
        description: result.message || 'Configuración actualizada correctamente',
      });
      onRefresh?.();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Error al actualizar configuración',
        variant: 'destructive',
      });
    } finally {
      setLoading(null);
    }
  };

  const handlePing = async () => {
    try {
      setLoading('ping');
      const result = await containersService.ping(containerId);
      if (result.success) {
        toast({
          title: 'Ping Exitoso',
          description: `Latencia: ${result.latency}ms`,
        });
      } else {
        toast({
          title: 'Ping Fallido',
          description: result.message || 'El contenedor no responde',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Error al hacer ping',
        variant: 'destructive',
      });
    } finally {
      setLoading(null);
    }
  };

  const handleHealthCheck = async () => {
    try {
      setLoading('health');
      const result = await containersService.healthCheck(containerId);
      if (result.success) {
        setHealthData(result.data);
        setShowHealthDialog(true);
      } else {
        toast({
          title: 'Health Check Fallido',
          description: result.message || 'No se pudo obtener el estado de salud',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Error al verificar salud',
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
          title="Ping/Status Docker"
          onClick={handlePing}
          disabled={loading !== null}
        >
          {loading === 'ping' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          title="Health Check MariaDB"
          onClick={handleHealthCheck}
          disabled={loading !== null}
        >
          {loading === 'health' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Activity className="h-4 w-4" />
          )}
        </Button>
      </div>

      <Dialog open={showHealthDialog} onOpenChange={setShowHealthDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Health Check - {containerName}</DialogTitle>
            <DialogDescription>
              Estado de salud del contenedor MariaDB
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {healthData && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Estado</p>
                  <p className="text-lg font-semibold">{healthData.status || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Conexiones</p>
                  <p className="text-lg font-semibold">{healthData.connections || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Uptime</p>
                  <p className="text-lg font-semibold">{healthData.uptime || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Versión</p>
                  <p className="text-lg font-semibold">{healthData.version || 'N/A'}</p>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
