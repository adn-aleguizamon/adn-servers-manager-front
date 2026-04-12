'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createDatabaseServer,
  updateDatabaseServer,
  DatabaseServer,
} from '@/lib/api/backup-manager';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(1, 'Nombre requerido'),
  description: z.string().optional(),
  engine: z.enum(['mariadb', 'mysql', 'postgresql']),
  host: z.string().min(1, 'Host requerido'),
  port: z.number().min(1).max(65535),
  username: z.string().min(1, 'Usuario requerido'),
  password: z.string().min(1, 'Password requerido'),
  monitoringEnabled: z.boolean(),
  backupEnabled: z.boolean(),
  monitoringMethod: z.enum(['active', 'passive']),
});

type FormValues = z.infer<typeof formSchema>;

interface ServerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  server?: DatabaseServer | null;
  onSuccess: () => void;
}

export function ServerFormDialog({
  open,
  onOpenChange,
  server,
  onSuccess,
}: ServerFormDialogProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: server
      ? {
          name: server.name,
          engine: server.engine as 'mariadb' | 'mysql' | 'postgresql',
          host: server.host,
          port: server.port,
          username: '',
          password: '',
          monitoringEnabled: server.monitoringEnabled,
          backupEnabled: server.backupEnabled,
          monitoringMethod: 'passive',
        }
      : {
          engine: 'mariadb',
          port: 3306,
          monitoringEnabled: true,
          backupEnabled: true,
          monitoringMethod: 'passive',
        },
  });

  const mutation = useMutation({
    mutationFn: async (data: FormValues) => {
      if (server) {
        return updateDatabaseServer(server.id, data);
      }
      return createDatabaseServer(data);
    },
    onSuccess: () => {
      toast.success(
        server ? 'Servidor actualizado' : 'Servidor creado',
        {
          description: `El servidor se ha ${server ? 'actualizado' : 'creado'} exitosamente.`,
        }
      );
      queryClient.invalidateQueries({ queryKey: ['database-servers'] });
      onSuccess();
    },
    onError: (error: Error) => {
      toast.error('Error', {
        description: error.message || 'Ocurrió un error al guardar el servidor.',
      });
    },
  });

  const onSubmit = (data: FormValues) => {
    mutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{server ? 'Editar' : 'Crear'} Servidor de BD</DialogTitle>
          <DialogDescription>
            {server
              ? 'Actualiza la información del servidor de base de datos.'
              : 'Agrega un nuevo servidor de base de datos al sistema de monitoreo.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre</Label>
              <Input
                id="name"
                placeholder="Mi Servidor MariaDB"
                {...register('name')}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="engine">Engine</Label>
              <Select
                value={watch('engine')}
                onValueChange={(value) => setValue('engine', value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un engine" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mariadb">MariaDB</SelectItem>
                  <SelectItem value="mysql">MySQL</SelectItem>
                  <SelectItem value="postgresql">PostgreSQL</SelectItem>
                </SelectContent>
              </Select>
              {errors.engine && (
                <p className="text-sm text-destructive">{errors.engine.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción (opcional)</Label>
            <Input
              id="description"
              placeholder="Servidor de producción"
              {...register('description')}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="host">Host</Label>
              <Input
                id="host"
                placeholder="localhost o IP"
                {...register('host')}
              />
              {errors.host && (
                <p className="text-sm text-destructive">{errors.host.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="port">Puerto</Label>
              <Input
                id="port"
                type="number"
                placeholder="3306"
                {...register('port', { valueAsNumber: true })}
              />
              {errors.port && (
                <p className="text-sm text-destructive">{errors.port.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="username">Usuario</Label>
              <Input
                id="username"
                placeholder="root"
                {...register('username')}
              />
              {errors.username && (
                <p className="text-sm text-destructive">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
              />
              {server && (
                <p className="text-xs text-muted-foreground">
                  Dejar en blanco para mantener la contraseña actual
                </p>
              )}
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label className="text-base">Monitoreo Habilitado</Label>
                <p className="text-sm text-muted-foreground">
                  Activar monitoreo de salud para este servidor
                </p>
              </div>
              <Switch
                checked={watch('monitoringEnabled')}
                onCheckedChange={(checked) => setValue('monitoringEnabled', checked)}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label className="text-base">Backup Habilitado</Label>
                <p className="text-sm text-muted-foreground">
                  Activar registro de backups para este servidor
                </p>
              </div>
              <Switch
                checked={watch('backupEnabled')}
                onCheckedChange={(checked) => setValue('backupEnabled', checked)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {server ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
