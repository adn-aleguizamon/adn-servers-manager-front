import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { snapshotConfigService, UpdateSnapshotConfigDto } from '@/services/snapshot-config.service';
import { queryKeys } from '@/lib/query-keys';
import { toast } from 'sonner';

export function useSnapshotConfigs() {
  return useQuery({
    queryKey: queryKeys.snapshotConfigs.all,
    queryFn: () => snapshotConfigService.list(),
  });
}

export function useSnapshotConfig(id: string) {
  return useQuery({
    queryKey: queryKeys.snapshotConfigs.detail(id),
    queryFn: () => snapshotConfigService.getById(id),
    enabled: !!id,
  });
}

export function useToggleSnapshotConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => snapshotConfigService.toggle(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.snapshotConfigs.all });
      toast.success(data.message);
    },
    onError: (error: Error) => {
      toast.error(`Error al cambiar estado: ${error.message}`);
    },
  });
}

export function useUpdateSnapshotConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSnapshotConfigDto }) =>
      snapshotConfigService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.snapshotConfigs.all });
      toast.success('Configuración actualizada exitosamente');
    },
    onError: (error: Error) => {
      toast.error(`Error al actualizar: ${error.message}`);
    },
  });
}

export function useDeleteSnapshotConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => snapshotConfigService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.snapshotConfigs.all });
      toast.success('Configuración eliminada exitosamente');
    },
    onError: (error: Error) => {
      toast.error(`Error al eliminar: ${error.message}`);
    },
  });
}
