'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';

interface ViewMyCnfModalProps {
  templateName: string;
  configContent: string;
}

export function ViewMyCnfModal({ templateName, configContent }: ViewMyCnfModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        title="Ver my.cnf"
        className="h-6 w-6 p-0"
      >
        <Eye className="h-4 w-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4">
            <DialogTitle>Configuración my.cnf - {templateName}</DialogTitle>
            <DialogDescription>
              Vista de solo lectura del archivo de configuración
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto px-6">
            <pre className="bg-muted p-4 rounded-md text-sm font-mono whitespace-pre-wrap">
              {configContent || '# Sin contenido'}
            </pre>
          </div>

          <div className="flex justify-end px-6 py-4 border-t">
            <Button onClick={() => setOpen(false)}>Cerrar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
