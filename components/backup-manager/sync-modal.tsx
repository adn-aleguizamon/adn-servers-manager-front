'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, Loader2, AlertTriangle } from 'lucide-react';
import { useSyncProgress, SyncProgress } from '@/hooks/use-sync-progress';
import { SyncProgressCard } from './sync-progress-card';
import { serversService } from '@/services/servers.service';
import { syncDatabases } from '@/lib/api/backup-manager';
import { toast } from 'sonner';

interface SyncModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SyncModal({ open, onOpenChange }: SyncModalProps) {
  const [selectedServerId, setSelectedServerId] = useState<string>('');
  const [syncId, setSyncId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  
  const { data: serversData } = useQuery({
    queryKey: ['servers'],
    queryFn: () => serversService.getAll(),
    enabled: open,
  });
  
  const { data, isConnected } = useSyncProgress(syncId);
  
  const [progress, setProgress] = useState<SyncProgress>({
    syncId: '',
    status: 'running',
    totalServers: 0,
    processedServers: 0,
    totalDatabases: 0,
    createdDatabases: 0,
    updatedDatabases: 0,
    deactivatedDatabases: 0,
    reactivatedDatabases: 0,
    errors: [],
    startedAt: new Date().toISOString(),
  });

  const handleStartSync = async () => {
    if (!selectedServerId) {
      toast.error('Selecciona un servidor');
      return;
    }

    try {
      setIsSyncing(true);
      setHasStarted(true);
      
      const clientSyncId = `sync_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
      setSyncId(clientSyncId);
      
      // Esperar un momento para que el SSE se conecte
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Iniciar sincronización de forma asíncrona (sin await)
      syncDatabases(clientSyncId, selectedServerId)
        .then(() => {
          console.log('[SyncModal] Sync request completed');
        })
        .catch((error) => {
          console.error('[SyncModal] Sync request failed:', error);
          toast.error('Error al iniciar la sincronización');
          setHasStarted(false);
          setSyncId(null);
        });
      
      toast.success('Sincronización iniciada');
      setIsSyncing(false);
    } catch (error) {
      toast.error('Error al iniciar la sincronización');
      console.error('Sync error:', error);
      setHasStarted(false);
      setSyncId(null);
      setIsSyncing(false);
    }
  };

  const handleClose = () => {
    setSelectedServerId('');
    setSyncId(null);
    setHasStarted(false);
    setProgress({
      syncId: '',
      status: 'running',
      totalServers: 0,
      processedServers: 0,
      totalDatabases: 0,
      createdDatabases: 0,
      updatedDatabases: 0,
      deactivatedDatabases: 0,
      reactivatedDatabases: 0,
      errors: [],
      startedAt: new Date().toISOString(),
    });
    onOpenChange(false);
  };

  useEffect(() => {
    if (data) {
      console.log('[SyncModal] Data received:', data);
      setProgress(data);
      
      if (data.status === 'completed' && data.errors.length === 0) {
        setTimeout(() => {
          handleClose();
        }, 3000);
      }
    }
  }, [data, onOpenChange]);

  const getStatusIcon = () => {
    switch (progress.status) {
      case 'running':
        return <Loader2 className="h-5 w-5 animate-spin text-blue-600" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-600" />;
    }
  };

  const getStatusText = () => {
    switch (progress.status) {
      case 'running':
        return 'Sincronizando...';
      case 'completed':
        return 'Sincronización Completada';
      case 'failed':
        return 'Sincronización Fallida';
    }
  };

  // Calcular progreso basándose en bases de datos procesadas
  const totalProcessed = progress.createdDatabases + progress.updatedDatabases + progress.deactivatedDatabases + progress.reactivatedDatabases;
  const progressPercentage = progress.totalDatabases > 0
    ? (totalProcessed / progress.totalDatabases) * 100
    : progress.totalServers > 0
    ? (progress.processedServers / progress.totalServers) * 100
    : 0;
  
  console.log('[SyncModal] Progress:', {
    percentage: progressPercentage,
    totalProcessed,
    totalDatabases: progress.totalDatabases,
    processedServers: progress.processedServers,
    totalServers: progress.totalServers
  });

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {hasStarted ? (
              <>
                {getStatusIcon()}
                {getStatusText()}
              </>
            ) : (
              'Sincronizar Bases de Datos'
            )}
          </DialogTitle>
          {hasStarted && (
            <DialogDescription>
              {progress.status === 'running' && (
                <span>
                  Procesando servidor {progress.processedServers} de {progress.totalServers}
                  {progress.currentServer && ` - ${progress.currentServer}`}
                </span>
              )}
              {progress.status === 'completed' && (
                <span>La sincronización se completó exitosamente</span>
              )}
              {progress.status === 'failed' && (
                <span>La sincronización falló. Revisa los errores.</span>
              )}
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="space-y-4">
          {!hasStarted && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="server-select">Servidor</Label>
                <Select value={selectedServerId} onValueChange={setSelectedServerId}>
                  <SelectTrigger id="server-select">
                    <SelectValue placeholder="Selecciona un servidor" />
                  </SelectTrigger>
                  <SelectContent>
                    {serversData?.map((server) => (
                      <SelectItem key={server.id} value={server.id}>
                        {server.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={handleStartSync} 
                disabled={isSyncing || !selectedServerId}
                className="w-full"
              >
                {isSyncing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Iniciando...
                  </>
                ) : (
                  'Sincronizar'
                )}
              </Button>
            </div>
          )}

          {hasStarted && (
            <>
              <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progreso</span>
              <span className="font-medium">{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>

          {!isConnected && progress.status === 'running' && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Conexión Perdida</AlertTitle>
              <AlertDescription>
                Se perdió la conexión con el servidor. Reconectando...
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4">
            <SyncProgressCard
              label="Creadas"
              value={progress.createdDatabases}
              variant="success"
            />
            <SyncProgressCard
              label="Actualizadas"
              value={progress.updatedDatabases}
              variant="info"
            />
            <SyncProgressCard
              label="Desactivadas"
              value={progress.deactivatedDatabases}
              variant="warning"
            />
            <SyncProgressCard
              label="Reactivadas"
              value={progress.reactivatedDatabases}
              variant="success"
            />
          </div>

          {progress.errors.length > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Errores ({progress.errors.length})</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                  {progress.errors.map((error, index) => (
                    <div key={index} className="text-sm">
                      • {error}
                    </div>
                  ))}
                </div>
              </AlertDescription>
            </Alert>
          )}

              {progress.status !== 'running' && (
                <div className="flex justify-end">
                  <Button onClick={handleClose}>
                    Cerrar
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
