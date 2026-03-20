import { apiClient } from '@/lib/api-client';

export interface MariaDBTemplate {
  id: string;
  name: string;
  description?: string;
  configContent: string;
  innodbBufferPoolSize: string;
  isDefault: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTemplateDto {
  name: string;
  description?: string;
  configContent: string;
  innodbBufferPoolSize: string;
  isDefault?: boolean;
  createdBy: string;
}

export const mariadbTemplatesService = {
  async getAll(): Promise<MariaDBTemplate[]> {
    const response = await apiClient.get('/api/mariadb-templates');
    return response.data;
  },

  async getOne(id: string): Promise<MariaDBTemplate> {
    const response = await apiClient.get(`/api/mariadb-templates/${id}`);
    return response.data;
  },

  async getDefault(): Promise<MariaDBTemplate | null> {
    const response = await apiClient.get('/api/mariadb-templates/default');
    return response.data;
  },

  async create(data: CreateTemplateDto): Promise<MariaDBTemplate> {
    const response = await apiClient.post('/api/mariadb-templates', data);
    return response.data;
  },

  async update(id: string, data: Partial<CreateTemplateDto>): Promise<MariaDBTemplate> {
    const response = await apiClient.patch(`/api/mariadb-templates/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/mariadb-templates/${id}`);
  },
};
