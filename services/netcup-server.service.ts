import { api } from './api';

export interface NetcupServer {
  id: number;
  name: string;
  nickname: string;
  hostname: string;
  state: 'running' | 'stopped' | 'starting' | 'stopping';
  hasSnapshotConfig: boolean;
}

export interface NetcupServersResponse {
  data: NetcupServer[];
}

export const netcupServerService = {
  list: () => api.get<NetcupServersResponse>('/api/netcup/servers'),
};
