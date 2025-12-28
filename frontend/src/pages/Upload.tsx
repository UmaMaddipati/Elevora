import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { resumeApi } from '../api/resumes';
import { analysisApi } from '../api/analyses';
import { roleApi, Role } from '../api/roles';

export const Upload: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [targetRoleId, setTargetRoleId] = useState('');
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const rolesData = await roleApi.getAll();
        setRoles(rolesData);
      } catch (err: any) {
        setError('Failed to load roles. Please refresh the page.');
      }
    };
    fetchRoles();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === 'application/pdf' || 
          selectedFile.type === 'application/msword' ||
          selectedFile.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        setFile(selectedFile);
        setError('');
      } else {
        setError('Please upload a PDF or DOCX file.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!file) {
      setError('Please select a file');
      return;
    }

    if (!targetRoleId) {
      setError('Please select a target role');
      return;
    }

    setIsLoading(true);

    try {
      // Upload resume
      const resume = await resumeApi.upload(file);
      
      // Create analysis
      const analysis = await analysisApi.create(resume.id, targetRoleId);
      
      // Navigate to dashboard with the new analysis
      navigate(`/dashboard?analysisId=${analysis.id}`);
    } catch (err: any) {
      console.error('Upload error:', err);
      let errorMessage = 'Upload failed. Please try again.';
      
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        errorMessage = 'Request timed out. The AI service may be processing. Please try again.';
      } else if (err.code === 'ECONNRESET' || err.message?.includes('ECONNRESET')) {
        errorMessage = 'Connection was reset. The AI service may be unavailable. Please try again or check if the AI service is running.';
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Group roles by category for nicer selection UI
  const groupedRoles = roles.reduce((acc: Record<string, Role[]>, role) => {
    const cat = role.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(role);
    return acc;
  }, {} as Record<string, Role[]>);

  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6">Upload Resume</h1>

          <div className="bg-gray-800 rounded-lg shadow-lg p-6">
            {error && (
              <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="file" className="block text-sm font-medium text-gray-300 mb-2">
                  Resume File (PDF or DOCX)
                </label>
                <input
                  id="file"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                  required
                />
                {file && (
                  <p className="mt-2 text-sm text-gray-400">Selected: {file.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-300 mb-2">
                  Target Role
                </label>
                <select
                  id="role"
                  value={targetRoleId}
                  onChange={(e) => setTargetRoleId(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-700 bg-gray-700 text-white rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select a role...</option>
                  {Object.entries(groupedRoles).map(([category, rolesInCategory]) => (
                    <optgroup key={category} label={category}>
                      {rolesInCategory.map((role) => (
                        <option key={role.roleId} value={role.roleId}>
                          {role.roleName} - {role.description}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isLoading || !file || !targetRoleId}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Analyzing...' : 'Upload & Analyze'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

