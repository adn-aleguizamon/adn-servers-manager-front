export function convertToCSV(data: any[]): string {
  if (data.length === 0) return '';

  const headers = [
    'ID',
    'Base de Datos',
    'Servidor',
    'Tipo',
    'Estado',
    'Tamaño (bytes)',
    'Inicio',
    'Fin',
    'Duración (ms)',
    'Origen',
  ];

  const rows = data.map(log => [
    log.id,
    log.database?.databaseName || '',
    log.server?.name || '',
    log.backupType,
    log.status,
    log.sizeBytes || 0,
    log.startedAt,
    log.completedAt || '',
    log.completedAt && log.startedAt 
      ? new Date(log.completedAt).getTime() - new Date(log.startedAt).getTime()
      : '',
    log.source,
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
}

export function downloadCSV(csv: string, filename: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
