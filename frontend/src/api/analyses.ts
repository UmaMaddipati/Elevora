import apiClient from './client';

export interface Skill {
  name: string;
  matched: boolean;
  confidence?: number;
}

export interface RecommendedRole {
  roleId: string;
  roleName: string;
  matchScore: number;
  reason: string;
}

export interface Resource {
  title: string;
  url: string;
  type: string;
}

export interface WeekPlan {
  week: number;
  title: string;
  skills: string[];
  resources: Resource[];
}

export interface Analysis {
  id: string;
  userId: string;
  resumeId: {
    originalName: string;
    uploadedAt: string;
  };
  targetRoleId: string;
  targetRoleName: string;
  matchScore: number;
  matchedSkills: Skill[];
  missingSkills: Skill[];
  recommendedRoles: RecommendedRole[];
  learningRoadmap: WeekPlan[];
  createdAt: string;
}

export const analysisApi = {
  create: async (resumeId: string, targetRoleId: string): Promise<Analysis> => {
    const response = await apiClient.post<Analysis>('/analyses', {
      resumeId,
      targetRoleId
    });
    return response.data;
  },

  getAll: async (): Promise<Analysis[]> => {
    const response = await apiClient.get<Analysis[]>('/analyses');
    return response.data;
  },

  getById: async (id: string): Promise<Analysis> => {
    const response = await apiClient.get<Analysis>(`/analyses/${id}`);
    return response.data;
  }
};

