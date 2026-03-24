'use client';

import { useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface TemplateDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (templateId: string) => void;
}

export function TemplateDrawer({ open, onOpenChange, onSuccess }: TemplateDrawerProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    innodbBufferPoolSize: '2G',
    configContent: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.innodbBufferPoolSize || !formData.configContent) {
      toast({
        title: 'Error',
        description: 'Por favor completa todos los campos requeridos',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);
      
      const response = await fetch('/api/mariadb-templates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          createdBy: 'user',
        }),
      });

      if (!response.ok) {
        throw new Error('Error al crear la plantilla');
      }

      const result = await response.json();
      
      toast({
        title: 'Éxito',
        description: 'Plantilla creada correctamente',
      });

      onSuccess?.(result.id);
      handleClose();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Error al crear la plantilla',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      description: '',
      innodbBufferPoolSize: '2G',
      configContent: '',
    });
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Nueva Plantilla MariaDB</SheetTitle>
          <SheetDescription>
            Crea una nueva plantilla de configuración para contenedores MariaDB
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: Plantilla Estándar"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descripción de la plantilla"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="innodbBufferPoolSize">Memoria InnoDB *</Label>
            <Input
              id="innodbBufferPoolSize"
              value={formData.innodbBufferPoolSize}
              onChange={(e) => setFormData({ ...formData, innodbBufferPoolSize: e.target.value })}
              placeholder="2G"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="configContent">Contenido my.cnf *</Label>
            <Textarea
              id="configContent"
              value={formData.configContent}
              onChange={(e) => setFormData({ ...formData, configContent: e.target.value })}
              placeholder="[mysqld]&#10;innodb_buffer_pool_size = 2G&#10;..."
              rows={12}
              className="font-mono text-sm"
              required
            />
          </div>

          <SheetFooter className="gap-2">
            <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creando...
                </>
              ) : (
                'Crear Plantilla'
              )}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
