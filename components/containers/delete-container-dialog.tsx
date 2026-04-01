'use client';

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

interface DeleteContainerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  containerName: string;
  onConfirm: () => void;
}

export function DeleteContainerDialog({
  open,
  onOpenChange,
  containerName,
  onConfirm,
}: DeleteContainerDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción eliminará el contenedor <strong>{containerName}</strong> de la base de datos.
            <br /><br />
            <strong>Nota:</strong> El contenedor NO será eliminado del servidor remoto, solo se eliminará el registro de la base de datos local.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
