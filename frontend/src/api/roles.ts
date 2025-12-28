import apiClient from './client';

export interface Role {
  roleId: string;
  roleName: string;
  description: string;
  category: string;
  requiredSkills: string[];
}

export const roleApi = {
  getAll: async (): Promise<Role[]> => {
    const response = await apiClient.get<Role[]>('/roles');
    return response.data;
  },

  getById: async (id: string): Promise<Role> => {
    const response = await apiClient.get<Role>(`/roles/${id}`);
    return response.data;
  }
};

