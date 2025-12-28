import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { analysisApi, Analysis } from '../api/analyses';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export const Dashboard: React.FC = () => {
  const [searchParams] = useSearchParams();
  const analysisId = searchParams.get('analysisId');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        setIsLoading(true);
        let analysisData: Analysis;

        // Validate analysisId - ignore if it's "undefined" or invalid
        if (analysisId && analysisId !== 'undefined' && analysisId !== 'null' && analysisId.trim() !== '') {
          analysisData = await analysisApi.getById(analysisId);
        } else {
          // Get latest analysis
          const analyses = await analysisApi.getAll();
          if (analyses.length === 0) {
            setError('No analysis found. Please upload a resume first.');
            setIsLoading(false);
            return;
          }
          analysisData = analyses[0];
        }

        setAnalysis(analysisData);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load analysis.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalysis();
  }, [analysisId]);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-xl text-white">Loading analysis...</div>
        </div>
      </Layout>
    );
  }

  if (error || !analysis) {
    return (
      <Layout>
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded">
          {error || 'Analysis not found'}
        </div>
      </Layout>
    );
  }

  // Prepare chart data
  const skillData = [
    { name: 'Matched', value: analysis.matchedSkills.length, color: '#10b981' },
    { name: 'Missing', value: analysis.missingSkills.length, color: '#ef4444' }
  ];

  const topSkills = [
    ...analysis.matchedSkills.slice(0, 5).map(s => ({ name: s.name, value: (s.confidence || 0.8) * 100, type: 'Matched' })),
    ...analysis.missingSkills.slice(0, 5).map(s => ({ name: s.name, value: 0, type: 'Missing' }))
  ];

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6">Dashboard</h1>

          {/* Match Score Card */}
          <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
            <div className="text-center">
              <p className="text-gray-400 mb-2">Match Score for</p>
              <h2 className="text-2xl font-semibold text-white mb-4">{analysis.targetRoleName}</h2>
              <div className={`text-6xl font-bold ${getScoreColor(analysis.matchScore)}`}>
                {analysis.matchScore}
              </div>
              <div className="text-gray-400 mt-2">out of 100</div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Skills Overview Pie Chart */}
            <div className="bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Skills Overview</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={skillData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {skillData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Top Skills Bar Chart */}
            <div className="bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Top Skills</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topSkills}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', color: '#fff' }} />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Skills Lists */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Matched Skills */}
            <div className="bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold text-green-400 mb-4">
                Matched Skills ({analysis.matchedSkills.length})
              </h3>
              <div className="space-y-2">
                {analysis.matchedSkills.length > 0 ? (
                  analysis.matchedSkills.map((skill, idx) => (
                    <div
                      key={idx}
                      className="bg-green-900/30 border border-green-700 rounded px-3 py-2 flex justify-between items-center"
                    >
                      <span className="text-white">{skill.name}</span>
                      {skill.confidence && (
                        <span className="text-green-400 text-sm">
                          {(skill.confidence * 100).toFixed(0)}%
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400">No matched skills found.</p>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold text-red-400 mb-4">
                Missing Skills ({analysis.missingSkills.length})
              </h3>
              <div className="space-y-2">
                {analysis.missingSkills.length > 0 ? (
                  analysis.missingSkills.map((skill, idx) => (
                    <div
                      key={idx}
                      className="bg-red-900/30 border border-red-700 rounded px-3 py-2"
                    >
                      <span className="text-white">{skill.name}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400">No missing skills. Great job!</p>
                )}
              </div>
            </div>
          </div>

          {/* Recommended Roles */}
          {analysis.recommendedRoles.length > 0 && (
            <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
              <h3 className="text-xl font-semibold text-white mb-4">Recommended Roles</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {analysis.recommendedRoles.map((role, idx) => (
                  <div
                    key={idx}
                    className="bg-gray-700 rounded-lg p-4 border border-gray-600"
                  >
                    <h4 className="text-lg font-semibold text-white mb-1">{role.roleName}</h4>
                    <div className="text-blue-400 font-bold mb-2">{role.matchScore}% Match</div>
                    <p className="text-gray-300 text-sm">{role.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Learning Roadmap */}
          {analysis.learningRoadmap.length > 0 && (
            <div className="bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Learning Roadmap</h3>
              <div className="space-y-4">
                {analysis.learningRoadmap.map((week, idx) => (
                  <div key={idx} className="bg-gray-700 rounded-lg p-4 border-l-4 border-blue-500">
                    <div className="flex items-center mb-2">
                      <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold mr-3">
                        Week {week.week}
                      </span>
                      <h4 className="text-lg font-semibold text-white">{week.title}</h4>
                    </div>
                    {week.skills.length > 0 && (
                      <div className="mb-3">
                        <p className="text-gray-400 text-sm mb-1">Skills to learn:</p>
                        <div className="flex flex-wrap gap-2">
                          {week.skills.map((skill, skillIdx) => (
                            <span
                              key={skillIdx}
                              className="bg-blue-900/50 text-blue-300 px-2 py-1 rounded text-xs"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {week.resources.length > 0 && (
                      <div>
                        <p className="text-gray-400 text-sm mb-2">Resources:</p>
                        <div className="space-y-2">
                          {week.resources.map((resource, resIdx) => (
                            <a
                              key={resIdx}
                              href={resource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-blue-400 hover:text-blue-300 text-sm underline"
                            >
                              📚 {resource.title} ({resource.type})
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

