'use client';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Check, ChevronsUpDown, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { getPhysicalServers, getDatabaseServers } from '@/lib/api/backup-manager';

interface BackupFiltersProps {
  filters: Record<string, string>;
  onFiltersChange: (filters: Record<string, string>) => void;
}

export function BackupFilters({ filters, onFiltersChange }: BackupFiltersProps) {
  const { data: physicalServers = [] } = useQuery({
    queryKey: ['physical-servers'],
    queryFn: getPhysicalServers,
  });

  const { data: databaseServersData } = useQuery({
    queryKey: ['database-servers-all'],
    queryFn: () => getDatabaseServers({ limit: 1000 }),
  });

  const databaseServers = databaseServersData?.data || [];

  const handleFilterChange = (key: string, value: string) => {
    onFiltersChange({ ...filters, [key]: value === '__all__' ? '' : value });
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const selectedPhysicalServer = physicalServers.find(
    (server) => server.id === filters.physicalServerId
  );

  const selectedDatabaseServer = databaseServers.find(
    (server) => server.id === filters.serverId
  );

  return (
    <div className="flex flex-wrap gap-4 p-4 bg-muted/50 rounded-lg">
      <div className="flex-1 min-w-[200px] relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar servidor..."
          value={filters.serverName || ''}
          onChange={(e) => handleFilterChange('serverName', e.target.value)}
          className="pl-10"
        />
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className="w-[220px] justify-between"
          >
            {selectedPhysicalServer ? selectedPhysicalServer.name : 'Servidor físico'}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[220px] p-0">
          <Command>
            <CommandInput placeholder="Buscar servidor..." />
            <CommandEmpty>No se encontraron servidores.</CommandEmpty>
            <CommandGroup>
              <CommandItem
                onSelect={() => handleFilterChange('physicalServerId', '')}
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
                  onSelect={() => handleFilterChange('physicalServerId', server.id)}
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
          </Command>
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className="w-[220px] justify-between"
          >
            {selectedDatabaseServer ? selectedDatabaseServer.name : 'Servidor BD'}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[220px] p-0">
          <Command>
            <CommandInput placeholder="Buscar servidor..." />
            <CommandEmpty>No se encontraron servidores.</CommandEmpty>
            <CommandGroup>
              <CommandItem
                onSelect={() => handleFilterChange('serverId', '')}
              >
                <Check
                  className={cn(
                    'mr-2 h-4 w-4',
                    !filters.serverId ? 'opacity-100' : 'opacity-0'
                  )}
                />
                Todos los servidores
              </CommandItem>
              {databaseServers.map((server) => (
                <CommandItem
                  key={server.id}
                  onSelect={() => handleFilterChange('serverId', server.id)}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      filters.serverId === server.id ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  {server.name}
                </CommandItem>
              ))}
            </CommandGroup>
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
          <SelectItem value="success">Exitoso</SelectItem>
          <SelectItem value="failed">Fallido</SelectItem>
          <SelectItem value="partial">Parcial</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.backupType || ''}
        onValueChange={(value) => handleFilterChange('backupType', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Todos los tipos" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos los tipos</SelectItem>
          <SelectItem value="full">Completo</SelectItem>
          <SelectItem value="incremental">Incremental</SelectItem>
          <SelectItem value="differential">Diferencial</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.source || ''}
        onValueChange={(value) => handleFilterChange('source', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Todos los orígenes" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos los orígenes</SelectItem>
          <SelectItem value="container">Contenedor</SelectItem>
          <SelectItem value="central">Central</SelectItem>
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
