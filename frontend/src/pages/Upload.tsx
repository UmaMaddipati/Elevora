import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { resumeApi } from '../api/resumes';
import { analysisApi } from '../api/analyses';
import { roleApi, Role } from '../api/roles';
import { motion } from 'framer-motion';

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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto"
        >
          <h1 className="text-3xl font-bold text-white mb-6">Upload Resume</h1>

          <div className="glass-panel glass-panel-hover rounded-2xl p-6 relative overflow-hidden">
            {isLoading && (
              <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mb-4"></div>
                <p className="text-white text-lg font-semibold animate-pulse">Analyzing Resume...</p>
              </div>
            )}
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
                  className="block w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-cyan-500 file:text-black hover:file:bg-cyan-400 file:transition-colors cursor-pointer"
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
                  className="block w-full px-3 py-2 border border-white/20 bg-white/5 text-white rounded-md focus:outline-none focus:ring-cyan-500 focus:border-cyan-500"
                  required
                >
                  <option value="" className="bg-gray-800 text-white">Select a role...</option>
                  {Object.entries(groupedRoles).map(([category, rolesInCategory]) => (
                    <optgroup key={category} label={category} className="bg-gray-800 text-gray-300 font-semibold">
                      {rolesInCategory.map((role) => (
                        <option key={role.roleId} value={role.roleId} className="bg-gray-800 text-white">
                          {role.roleName} - {role.description}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading || !file || !targetRoleId}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-semibold text-black bg-cyan-400 hover:bg-cyan-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Analyzing...' : 'Upload & Analyze'}
              </motion.button>
            </form>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

