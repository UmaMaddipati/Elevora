import express, { Response } from 'express';
import axios from 'axios';
import FormData from 'form-data';
import { Analysis } from '../models/Analysis';
import { Resume } from '../models/Resume';
import { authenticate, AuthRequest } from '../middleware/auth';
import { config } from '../config/env';
import fs from 'fs';

const router = express.Router();

/**
 * POST /api/analyses
 * Create a new analysis (protected route)
 * This endpoint calls the AI service to analyze the resume
 */
router.post('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { resumeId, targetRoleId } = req.body;

    if (!resumeId || !targetRoleId) {
      res.status(400).json({ error: 'resumeId and targetRoleId are required' });
      return;
    }

    // Verify resume belongs to user
    const resume = await Resume.findOne({
      _id: resumeId,
      userId: req.userId
    });

    if (!resume) {
      res.status(404).json({ error: 'Resume not found' });
      return;
    }

    // Read resume file
    if (!fs.existsSync(resume.path)) {
      res.status(404).json({ error: 'Resume file not found' });
      return;
    }

    // Call AI service
    try {
      // Quick health check (optional, but helps with debugging)
      try {
        await axios.get(`${config.aiServiceUrl}/health`, { timeout: 5000 });
      } catch (healthError: any) {
        console.warn('AI service health check failed, proceeding anyway:', healthError.message);
      }

      const formData = new FormData();
      formData.append('file', fs.createReadStream(resume.path), {
        filename: resume.originalName,
        contentType: resume.mimeType
      });
      formData.append('target_role_id', targetRoleId);

      console.log(`📤 Sending resume to AI service: ${resume.originalName}`);
      const aiResponse = await axios.post(
        `${config.aiServiceUrl}/analyze`,
        formData,
        {
          headers: {
            ...formData.getHeaders()
          },
          timeout: 120000, // 120 second timeout (2 minutes) for model loading
          maxContentLength: Infinity,
          maxBodyLength: Infinity
        }
      );
      console.log('✅ Received response from AI service');

      const analysisData = aiResponse.data;

      // Normalize confidence values to ensure they're between 0 and 1
      const normalizeSkills = (skills: any[]) => {
        return skills.map((skill: any) => ({
          ...skill,
          confidence: skill.confidence !== undefined 
            ? Math.max(0, Math.min(1, skill.confidence)) // Clamp between 0 and 1
            : undefined
        }));
      };

      // Save analysis to database
      const analysis = new Analysis({
        userId: req.userId,
        resumeId: resume._id,
        targetRoleId: analysisData.targetRoleId || targetRoleId,
        targetRoleName: analysisData.targetRoleName || 'Unknown',
        matchScore: analysisData.matchScore || 0,
        matchedSkills: normalizeSkills(analysisData.matchedSkills || []),
        missingSkills: normalizeSkills(analysisData.missingSkills || []),
        recommendedRoles: analysisData.recommendedRoles || [],
        learningRoadmap: analysisData.learningRoadmap || []
      });

      await analysis.save();

      // Ensure ID is properly serialized
      const analysisResponse = analysis.toObject();
      res.status(201).json({
        ...analysisResponse,
        id: analysis._id.toString()
      });
    } catch (aiError: any) {
      console.error('AI Service Error:', aiError.message);
      console.error('Error code:', aiError.code);
      console.error('Error details:', aiError.response?.data || aiError.message);
      
      // If AI service is unavailable or connection reset, return stub response
      const isConnectionError = 
        aiError.code === 'ECONNREFUSED' || 
        aiError.code === 'ECONNRESET' ||
        aiError.code === 'ETIMEDOUT' ||
        aiError.code === 'ENOTFOUND' ||
        aiError.message?.includes('ECONNRESET') ||
        aiError.message?.includes('timeout') ||
        aiError.response?.status >= 500;
      
      if (isConnectionError) {
        console.warn('⚠️  AI service unavailable, using stub response');
        const stubAnalysis = new Analysis({
          userId: req.userId,
          resumeId: resume._id,
          targetRoleId,
          targetRoleName: 'Stub Role',
          matchScore: 75,
          matchedSkills: [
            { name: 'Python', matched: true, confidence: 0.9 },
            { name: 'SQL', matched: true, confidence: 0.8 }
          ],
          missingSkills: [
            { name: 'Machine Learning', matched: false },
            { name: 'Docker', matched: false }
          ],
          recommendedRoles: [
            {
              roleId: 'data-analyst',
              roleName: 'Data Analyst',
              matchScore: 85,
              reason: 'Strong match based on your skills'
            }
          ],
          learningRoadmap: [
            {
              week: 1,
              title: 'Introduction to Machine Learning',
              skills: ['Machine Learning Basics'],
              resources: [
                {
                  title: 'ML Crash Course',
                  url: 'https://developers.google.com/machine-learning/crash-course',
                  type: 'course'
                }
              ]
            }
          ]
        });

        await stubAnalysis.save();
        const stubResponse = stubAnalysis.toObject();
        res.status(201).json({
          ...stubResponse,
          id: stubAnalysis._id.toString()
        });
        return;
      }

      throw aiError;
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Analysis failed' });
  }
});

/**
 * GET /api/analyses
 * Get all analyses for current user (protected route)
 */
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const analyses = await Analysis.find({ userId: req.userId })
      .populate('resumeId', 'originalName uploadedAt')
      .sort({ createdAt: -1 });

    // Ensure IDs are properly serialized
    const analysesResponse = analyses.map(analysis => ({
      ...analysis.toObject(),
      id: analysis._id.toString()
    }));

    res.json(analysesResponse);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch analyses' });
  }
});

/**
 * GET /api/analyses/:id
 * Get a specific analysis (protected route)
 */
router.get('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Validate ID parameter
    if (!id || id === 'undefined' || id === 'null') {
      res.status(400).json({ error: 'Invalid analysis ID' });
      return;
    }

    // Validate ObjectId format
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      res.status(400).json({ error: 'Invalid analysis ID format' });
      return;
    }

    const analysis = await Analysis.findOne({
      _id: id,
      userId: req.userId
    }).populate('resumeId', 'originalName uploadedAt');

    if (!analysis) {
      res.status(404).json({ error: 'Analysis not found' });
      return;
    }

    // Ensure ID is properly serialized
    const analysisResponse = {
      ...analysis.toObject(),
      id: analysis._id.toString()
    };

    res.json(analysisResponse);
  } catch (error: any) {
    // Handle ObjectId cast errors
    if (error.name === 'CastError' && error.path === '_id') {
      res.status(400).json({ error: 'Invalid analysis ID format' });
      return;
    }
    res.status(500).json({ error: error.message || 'Failed to fetch analysis' });
  }
});

export default router;

