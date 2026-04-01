'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Settings, Loader2 } from 'lucide-react';
import { containersService } from '@/services/containers.service';
import { useToast } from '@/hooks/use-toast';

interface UpdateContainerModalProps {
  containerId: string;
  containerName: string;
  currentMemory: string;
  currentMycnf: string;
}

export function UpdateContainerModal({
  containerId,
  containerName,
  currentMemory,
  currentMycnf,
}: UpdateContainerModalProps) {
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [memoryLimit, setMemoryLimit] = useState(currentMemory);
  const [mycnfContent, setMycnfContent] = useState(currentMycnf);
  const { toast } = useToast();

  const handleOpenChange = (newOpen: boolean) => {
    if (!loading) {
      setOpen(newOpen);
      if (newOpen) {
        setMemoryLimit(currentMemory);
        setMycnfContent(currentMycnf);
      }
    }
  };

  const handleUpdate = () => {
    setConfirmOpen(true);
  };

  const handleConfirmUpdate = async () => {
    try {
      setLoading(true);
      setConfirmOpen(false);

      const result = await containersService.updateContainer(containerId, {
        memoryLimit,
        mycnfContent,
      });

      if (result.success) {
        toast({
          title: 'Contenedor Actualizado',
          description: result.message || 'El contenedor se actualizó correctamente',
        });
        setOpen(false);
        // Recargar los datos de la tabla en lugar de la página completa
        window.location.reload();
      } else {
        toast({
          title: 'Error al Actualizar',
          description: result.error || 'No se pudo actualizar el contenedor',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Error al actualizar contenedor',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        title="Actualizar contenedor"
        onClick={() => setOpen(true)}
      >
        <Settings className="h-4 w-4" />
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4">
            <DialogTitle>Actualizar Contenedor - {containerName}</DialogTitle>
            <DialogDescription>
              Actualiza la memoria y configuración my.cnf del contenedor. Los cambios se aplicarán inmediatamente.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="memory">Memoria del Contenedor</Label>
              <Input
                id="memory"
                value={memoryLimit}
                onChange={(e) => setMemoryLimit(e.target.value)}
                placeholder="ej: 512m, 1g, 2.6g"
                disabled={loading}
              />
              <p className="text-sm text-muted-foreground">
                Formato: número seguido de 'm' (megabytes) o 'g' (gigabytes). Ejemplos: 512m, 1g, 2.6g
              </p>
            </div>

            <div className="space-y-2 flex-1">
              <Label htmlFor="mycnf">Configuración my.cnf</Label>
              <Textarea
                id="mycnf"
                value={mycnfContent}
                onChange={(e) => setMycnfContent(e.target.value)}
                className="font-mono text-sm resize-none h-[calc(85vh-280px)]"
                disabled={loading}
              />
              <p className="text-sm text-muted-foreground">
                Edita la configuración de MariaDB. Asegúrate de mantener la sintaxis correcta.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 px-6 py-4 border-t">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={loading || !memoryLimit || !mycnfContent}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Actualizando...
                </>
              ) : (
                'Actualizar'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Confirmar actualización?</AlertDialogTitle>
            <AlertDialogDescription>
              Los cambios se aplicarán inmediatamente al contenedor <strong>{containerName}</strong>.
              <br /><br />
              El contenedor se reiniciará automáticamente. Si hay algún error, se revertirán los cambios automáticamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmUpdate} disabled={loading}>
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
