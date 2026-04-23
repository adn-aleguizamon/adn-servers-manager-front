'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, X, Server } from 'lucide-react';
import { getPhysicalServers } from '@/lib/api/backup-manager';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DatabaseFiltersProps {
  filters: Record<string, string>;
  onFiltersChange: (filters: Record<string, string>) => void;
}

export function DatabaseFilters({ filters, onFiltersChange }: DatabaseFiltersProps) {
  const handleFilterChange = (key: string, value: string) => {
    onFiltersChange({ ...filters, [key]: value === '__all__' ? '' : value });
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const [openPhysicalServer, setOpenPhysicalServer] = useState(false);

  const { data: physicalServers = [] } = useQuery({
    queryKey: ['physical-servers'],
    queryFn: getPhysicalServers,
  });

  const selectedPhysicalServer = physicalServers.find(
    (server) => server.id === filters.physicalServerId
  );

  return (
    <div className="flex flex-wrap gap-4 p-4 bg-muted/50 rounded-lg">
      <div className="flex-1 min-w-[200px] relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre..."
          value={filters.search || ''}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="min-w-[200px] relative">
        <Server className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
        <Input
          placeholder="Filtrar por servidor..."
          value={filters.serverName || ''}
          onChange={(e) => handleFilterChange('serverName', e.target.value)}
          className="pl-10"
        />
      </div>

      <Popover open={openPhysicalServer} onOpenChange={setOpenPhysicalServer}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={openPhysicalServer}
            className="w-[200px] justify-between"
          >
            {selectedPhysicalServer ? selectedPhysicalServer.name : 'Servidor físico...'}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0">
          <Command>
            <CommandInput placeholder="Buscar servidor..." />
            <CommandList>
              <CommandEmpty>No se encontró servidor.</CommandEmpty>
              <CommandGroup>
                <CommandItem
                  onSelect={() => {
                    handleFilterChange('physicalServerId', '');
                    setOpenPhysicalServer(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      !filters.physicalServerId ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  Todos los servidores
                </CommandItem>
                {physicalServers.map((server) => (
                  <CommandItem
                    key={server.id}
                    value={server.name}
                    onSelect={() => {
                      handleFilterChange('physicalServerId', server.id);
                      setOpenPhysicalServer(false);
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        filters.physicalServerId === server.id ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {server.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <Select
        value={filters.status || ''}
        onValueChange={(value) => handleFilterChange('status', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Todos los estados" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos los estados</SelectItem>
          <SelectItem value="active">Activo</SelectItem>
          <SelectItem value="inactive">Inactivo</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.healthStatus || ''}
        onValueChange={(value) => handleFilterChange('healthStatus', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Todas las saludes" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas las saludes</SelectItem>
          <SelectItem value="healthy">Saludable</SelectItem>
          <SelectItem value="warning">Advertencia</SelectItem>
          <SelectItem value="critical">Crítico</SelectItem>
          <SelectItem value="unknown">Desconocido</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.priority || ''}
        onValueChange={(value) => handleFilterChange('priority', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Todas las prioridades" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas las prioridades</SelectItem>
          <SelectItem value="low">Baja</SelectItem>
          <SelectItem value="normal">Normal</SelectItem>
          <SelectItem value="high">Alta</SelectItem>
          <SelectItem value="critical">Crítica</SelectItem>
        </SelectContent>
      </Select>

      {Object.keys(filters).length > 0 && (
        <Button variant="outline" onClick={clearFilters} size="sm">
          <X className="mr-2 h-4 w-4" />
          Limpiar
        </Button>
      )}
    </div>
  );
}
