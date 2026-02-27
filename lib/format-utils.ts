export function formatDuration(startedAt: string, completedAt: string | null): string {
  if (!completedAt) return '-';
  const ms = new Date(completedAt).getTime() - new Date(startedAt).getTime();
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}m ${seconds}s`;
}

export function formatSize(bytes: string | null): string {
  if (!bytes) return '-';
  const numBytes = Number(bytes);
  if (isNaN(numBytes)) return '-';
  
  const gb = numBytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  
  const mb = numBytes / (1024 * 1024);
  return `${mb.toFixed(0)} MB`;
}
