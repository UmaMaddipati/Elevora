import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { analysisApi, Analysis } from '../api/analyses';
import { motion } from 'framer-motion';

export const History: React.FC = () => {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAnalyses = async () => {
      try {
        const data = await analysisApi.getAll();
        setAnalyses(data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load history.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalyses();
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleViewAnalysis = (analysisId: string) => {
    navigate(`/dashboard?analysisId=${analysisId}`);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-xl text-white">Loading history...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto"
        >
          <h1 className="text-3xl font-bold text-white mb-6">Analysis History</h1>

          {error && (
            <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {analyses.length === 0 ? (
            <div className="glass-panel glass-panel-hover rounded-2xl p-8 text-center">
              <p className="text-gray-300 text-lg mb-4">No analysis history found.</p>
              <button
                onClick={() => navigate('/upload')}
                className="bg-cyan-500 hover:bg-cyan-400 text-black font-semibold px-6 py-2 rounded-md transition-colors"
              >
                Upload Your First Resume
              </button>
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {analyses.map((analysis) => (
                <motion.div
                  variants={itemVariants}
                  whileHover={{ scale: 1.02, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                  key={analysis.id}
                  className="glass-panel glass-panel-hover rounded-2xl p-6 cursor-pointer"
                  onClick={() => handleViewAnalysis(analysis.id)}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {analysis.targetRoleName}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {analysis.resumeId?.originalName || 'Resume'}
                      </p>
                    </div>
                    <div className={`text-2xl font-bold ${getScoreColor(analysis.matchScore)}`}>
                      {analysis.matchScore}
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Matched Skills:</span>
                      <span className="text-green-400 font-semibold">
                        {analysis.matchedSkills.length}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Missing Skills:</span>
                      <span className="text-red-400 font-semibold">
                        {analysis.missingSkills.length}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-700">
                    <p className="text-xs text-gray-500">{formatDate(analysis.createdAt)}</p>
                    <button className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium">
                      View Details
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
};

