'use client';

import { useState } from 'react';
import { Check, ChevronsUpDown, Server, X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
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
import { useNetcupServers } from '@/hooks/use-netcup-servers';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface ServerSelectorProps {
  value?: number;
  onValueChange: (value: number) => void;
  disabled?: boolean;
}

export function ServerSelector({
  value,
  onValueChange,
  disabled,
}: ServerSelectorProps) {
  const [open, setOpen] = useState(false);
  const { data, isLoading, error } = useNetcupServers();

  const servers = data?.data || [];
  const selectedServer = servers.find((server) => server.id === value);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onValueChange(0);
  };

  if (isLoading) {
    return <Skeleton className="h-10 w-full" />;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error.message?.includes('503') || error.message?.includes('Service Unavailable')
            ? 'Netcup no está conectado. Por favor, conecta tu cuenta de Netcup primero.'
            : 'Error al cargar los servidores. Intenta nuevamente.'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {selectedServer ? (
            <span className="flex items-center gap-2 flex-1">
              <Server className="h-4 w-4" />
              <span className="font-medium">{selectedServer.nickname} ({selectedServer.id})</span>
              <span
                className={cn(
                  'text-xs px-2 py-0.5 rounded-full',
                  selectedServer.state === 'running'
                    ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                )}
              >
                {selectedServer.state}
              </span>
            </span>
          ) : (
            <span className="text-muted-foreground">Buscar servidor...</span>
          )}
          <div className="flex items-center gap-1">
            {selectedServer && !disabled && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 hover:bg-destructive/10"
                onClick={handleClear}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar servidor..." />
          <CommandList>
            <CommandEmpty>No se encontraron servidores.</CommandEmpty>
            <CommandGroup>
              {servers.map((server) => {
                const isDisabled = server.hasSnapshotConfig;
                const serverItem = (
                  <CommandItem
                    key={server.id}
                    value={`${server.nickname} ${server.id}`}
                    onSelect={() => {
                      if (!isDisabled) {
                        onValueChange(server.id);
                        setOpen(false);
                      }
                    }}
                    disabled={isDisabled}
                    className={cn(
                      isDisabled && 'opacity-50 cursor-not-allowed'
                    )}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === server.id ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <Server className="h-4 w-4" />
                        <span className="font-medium">
                          {server.nickname} ({server.id})
                        </span>
                        <span
                          className={cn(
                            'text-xs px-2 py-0.5 rounded-full',
                            server.state === 'running'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                              : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                          )}
                        >
                          {server.state}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {server.hostname}
                      </span>
                    </div>
                  </CommandItem>
                );

                if (isDisabled) {
                  return (
                    <TooltipProvider key={server.id}>
                      <Tooltip>
                        <TooltipTrigger asChild>{serverItem}</TooltipTrigger>
                        <TooltipContent>
                          <p>Ya existe una configuración para este servidor</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  );
                }

                return serverItem;
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
