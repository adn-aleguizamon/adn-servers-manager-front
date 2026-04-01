'use client';

import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { containersColumns } from './containers-columns';
import { containersService, MariaDBContainer } from '@/services/containers.service';
import { RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { flexRender, getCoreRowModel, useReactTable, ColumnDef } from '@tanstack/react-table';

interface ContainerActionsContextType {
  updateContainerStatus: (containerId: string) => Promise<void>;
}

const ContainerActionsContext = createContext<ContainerActionsContextType | null>(null);

export const useContainerActions = () => {
  const context = useContext(ContainerActionsContext);
  if (!context) {
    throw new Error('useContainerActions must be used within ContainerActionsProvider');
  }
  return context;
};

export function ContainersDataTable() {
  const [containers, setContainers] = useState<MariaDBContainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [serverId, setServerId] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      loadContainers();
    }, 500);

    return () => clearTimeout(timer);
  }, [search, serverId, page, pageSize]);

  const loadContainers = async () => {
    try {
      setLoading(true);
      const response = await containersService.getAll({
        search: search || undefined,
        serverId: serverId === 'all' ? undefined : serverId,
        page,
        limit: pageSize,
      });
      setContainers(response.data);
      setTotalPages(response.pagination.totalPages);
      setTotal(response.pagination.total);
    } catch (error: any) {
      console.error('Failed to load containers:', error);
      toast({
        title: 'Error',
        description: error.message || 'Error al cargar contenedores',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const updateContainerStatus = useCallback(async (containerId: string) => {
    try {
      // Obtener el contenedor actualizado del servidor
      const response = await containersService.getAll();
      const updatedContainer = response.data.find((c: MariaDBContainer) => c.id === containerId);
      
      if (updatedContainer) {
        // Actualizar solo el contenedor específico en el estado
        setContainers(prevContainers => 
          prevContainers.map(container => 
            container.id === containerId ? updatedContainer : container
          )
        );
      }
    } catch (error) {
      console.error('Failed to update container status:', error);
    }
  }, []);

  const table = useReactTable({
    data: containers,
    columns: containersColumns as ColumnDef<MariaDBContainer>[],
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: totalPages,
  });

  return (
    <ContainerActionsContext.Provider value={{ updateContainerStatus }}>
      <div className="space-y-4">
        <div className="flex gap-4">
          <Input
            placeholder="Buscar por cliente o puerto..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="max-w-sm"
          />
          <Select value={serverId} onValueChange={(value) => {
            setServerId(value);
            setPage(1);
          }}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Todos los servidores" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los servidores</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={containersColumns.length} className="h-24 text-center">
                    <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={containersColumns.length} className="h-24 text-center">
                    No se encontraron resultados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Mostrando {containers.length} de {total} contenedores
          </div>
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium">Filas por página</p>
              <Select
                value={`${pageSize}`}
                onValueChange={(value) => {
                  setPageSize(Number(value));
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue placeholder={pageSize} />
                </SelectTrigger>
                <SelectContent side="top">
                  {[10, 20, 30, 40, 50].map((size) => (
                    <SelectItem key={size} value={`${size}`}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-[100px] items-center justify-center text-sm font-medium">
              Página {page} de {totalPages}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => setPage(1)}
                disabled={page === 1}
              >
                <span className="sr-only">Primera página</span>
                {'<<'}
              </Button>
              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                <span className="sr-only">Página anterior</span>
                {'<'}
              </Button>
              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
              >
                <span className="sr-only">Página siguiente</span>
                {'>'}
              </Button>
              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => setPage(totalPages)}
                disabled={page === totalPages}
              >
                <span className="sr-only">Última página</span>
                {'>>'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </ContainerActionsContext.Provider>
  );
}
