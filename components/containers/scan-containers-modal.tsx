'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { containersService } from '@/services/containers.service';
import { useToast } from '@/hooks/use-toast';
import { Server } from '@/services/servers.service';

interface ScanContainersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  servers: Server[];
  onSuccess?: () => void;
}

interface ScannedContainer {
  id: string;
  name: string;
  slug: string;
  port: number;
  state: string;
  exists: boolean;
  existingId?: string;
}

export function ScanContainersModal({ open, onOpenChange, servers, onSuccess }: ScanContainersModalProps) {
  const { toast } = useToast();
  const [serverId, setServerId] = useState('');
  const [scanning, setScanning] = useState(false);
  const [importing, setImporting] = useState(false);
  const [scannedContainers, setScannedContainers] = useState<ScannedContainer[]>([]);
  const [selectedContainers, setSelectedContainers] = useState<Set<string>>(new Set());

  const handleScan = async () => {
    if (!serverId) {
      toast({
        title: 'Error',
        description: 'Selecciona un servidor',
        variant: 'destructive',
      });
      return;
    }

    try {
      setScanning(true);
      const containers = await containersService.scanContainers(serverId);
      setScannedContainers(containers);
      
      // Pre-seleccionar contenedores que no existen
      const newContainerIds = containers
        .filter(c => !c.exists)
        .map(c => c.id);
      setSelectedContainers(new Set(newContainerIds));

      toast({
        title: 'Escaneo Completado',
        description: `Se encontraron ${containers.length} contenedores MariaDB`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Error al escanear contenedores',
        variant: 'destructive',
      });
    } finally {
      setScanning(false);
    }
  };

  const handleImport = async () => {
    if (selectedContainers.size === 0) {
      toast({
        title: 'Error',
        description: 'Selecciona al menos un contenedor',
        variant: 'destructive',
      });
      return;
    }

    try {
      setImporting(true);
      const result = await containersService.importContainers(
        serverId,
        Array.from(selectedContainers)
      );

      toast({
        title: 'Importación Exitosa',
        description: result.message || 'Contenedores importados correctamente',
      });

      onSuccess?.();
      handleClose();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Error al importar contenedores',
        variant: 'destructive',
      });
    } finally {
      setImporting(false);
    }
  };

  const handleClose = () => {
    setServerId('');
    setScannedContainers([]);
    setSelectedContainers(new Set());
    onOpenChange(false);
  };

  const toggleContainer = (containerId: string) => {
    const newSelected = new Set(selectedContainers);
    if (newSelected.has(containerId)) {
      newSelected.delete(containerId);
    } else {
      newSelected.add(containerId);
    }
    setSelectedContainers(newSelected);
  };

  const toggleAll = () => {
    if (selectedContainers.size === scannedContainers.length) {
      setSelectedContainers(new Set());
    } else {
      setSelectedContainers(new Set(scannedContainers.map(c => c.id)));
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Escanear Contenedores MariaDB</DialogTitle>
          <DialogDescription>
            Escanea un servidor para detectar contenedores MariaDB en ejecución e importarlos al sistema
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <Label htmlFor="server">Servidor</Label>
              <Select value={serverId} onValueChange={setServerId} disabled={scanning || scannedContainers.length > 0}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un servidor" />
                </SelectTrigger>
                <SelectContent>
                  {servers.map(server => (
                    <SelectItem key={server.id} value={server.id}>
                      {server.name} ({server.ipAddress})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                onClick={handleScan}
                disabled={!serverId || scanning || scannedContainers.length > 0}
              >
                {scanning ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Escaneando...
                  </>
                ) : (
                  'Escanear'
                )}
              </Button>
            </div>
          </div>

          {scannedContainers.length > 0 && (
            <>
              <div className="border rounded-lg">
                <div className="p-4 border-b bg-muted/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedContainers.size === scannedContainers.length}
                        onCheckedChange={toggleAll}
                      />
                      <span className="font-medium">
                        Seleccionar todos ({selectedContainers.size}/{scannedContainers.length})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="divide-y max-h-96 overflow-y-auto">
                  {scannedContainers.map((container) => (
                    <div
                      key={container.id}
                      className="p-4 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <Checkbox
                          checked={selectedContainers.has(container.id)}
                          onCheckedChange={() => toggleContainer(container.id)}
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{container.name}</p>
                            {container.exists ? (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                                <span>Ya existe</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 text-sm text-blue-500">
                                <XCircle className="h-4 w-4" />
                                <span>Nuevo</span>
                              </div>
                            )}
                          </div>
                          <div className="flex gap-4 mt-1 text-sm text-muted-foreground">
                            <span>Slug: {container.slug}</span>
                            <span>Puerto: {container.port}</span>
                            <span>Estado: {container.state}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={importing}>
            Cancelar
          </Button>
          {scannedContainers.length > 0 && (
            <Button onClick={handleImport} disabled={selectedContainers.size === 0 || importing}>
              {importing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Importando...
                </>
              ) : (
                `Importar ${selectedContainers.size} contenedor${selectedContainers.size !== 1 ? 'es' : ''}`
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
