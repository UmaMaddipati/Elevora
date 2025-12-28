import apiClient from './client';

export interface Resume {
  id: string;
  filename: string;
  originalName: string;
  size: number;
  uploadedAt: string;
}

export const resumeApi = {
  upload: async (file: File): Promise<Resume> => {
    const formData = new FormData();
    formData.append('resume', file);
    const response = await apiClient.post<Resume>('/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  getAll: async (): Promise<Resume[]> => {
    const response = await apiClient.get<Resume[]>('/resumes');
    return response.data;
  },

  getById: async (id: string): Promise<Resume> => {
    const response = await apiClient.get<Resume>(`/resumes/${id}`);
    return response.data;
  }
};

