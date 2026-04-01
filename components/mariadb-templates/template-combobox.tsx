'use client';

import * as React from 'react';
import { Check, ChevronsUpDown, Plus } from 'lucide-react';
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

interface Template {
  id: string;
  name: string;
  description?: string;
  servers?: Array<{
    id: string;
    name: string;
  }>;
}

interface TemplateComboboxProps {
  templates: Template[];
  value: string;
  onValueChange: (value: string) => void;
  onCreateNew?: () => void;
}

export function TemplateCombobox({
  templates,
  value,
  onValueChange,
  onCreateNew,
}: TemplateComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const selectedTemplate = templates.find((template) => template.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {selectedTemplate ? selectedTemplate.name : 'Selecciona una plantilla...'}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar plantilla..." />
          <CommandList className="max-h-[400px]">
            <CommandEmpty>No se encontraron plantillas.</CommandEmpty>
            <CommandGroup>
              {templates.map((template) => (
                <CommandItem
                  key={template.id}
                  value={template.name}
                  onSelect={() => {
                    onValueChange(template.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === template.id ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  <div className="flex flex-col flex-1">
                    <span className="font-medium">{template.name}</span>
                    {template.servers && template.servers.length > 0 && (
                      <span className="text-xs text-muted-foreground">
                        {template.servers.map(s => s.name).join(', ')}
                      </span>
                    )}
                    {template.description && (
                      <span className="text-xs text-muted-foreground italic">
                        {template.description}
                      </span>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
            {onCreateNew && (
              <>
                <CommandGroup>
                  <CommandItem
                    onSelect={() => {
                      setOpen(false);
                      onCreateNew();
                    }}
                    className="text-primary"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Nueva Plantilla
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
