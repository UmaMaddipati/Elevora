import mongoose, { Document, Schema } from 'mongoose';

/**
 * Analysis Model
 * Stores skill gap analysis results and recommendations
 */
export interface ISkill {
  name: string;
  matched: boolean;
  confidence?: number;
}

export interface IRecommendedRole {
  roleId: string;
  roleName: string;
  matchScore: number;
  reason: string;
}

export interface IWeekPlan {
  week: number;
  title: string;
  skills: string[];
  resources: Array<{
    title: string;
    url: string;
    type: string;
  }>;
}

export interface IAnalysis extends Document {
  userId: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  targetRoleId: string;
  targetRoleName: string;
  matchScore: number;
  matchedSkills: ISkill[];
  missingSkills: ISkill[];
  recommendedRoles: IRecommendedRole[];
  learningRoadmap: IWeekPlan[];
  createdAt: Date;
}

const SkillSchema = new Schema<ISkill>({
  name: { type: String, required: true },
  matched: { type: Boolean, required: true },
  confidence: { 
    type: Number, 
    min: 0, 
    max: 1,
    required: false // Optional field
  }
});

const RecommendedRoleSchema = new Schema<IRecommendedRole>({
  roleId: { type: String, required: true },
  roleName: { type: String, required: true },
  matchScore: { type: Number, required: true, min: 0, max: 100 },
  reason: { type: String, required: true }
});

const WeekPlanSchema = new Schema<IWeekPlan>({
  week: { type: Number, required: true },
  title: { type: String, required: true },
  skills: [{ type: String }],
  resources: [
    {
      title: { type: String, required: true },
      url: { type: String, required: true },
      type: { type: String, required: true }
    }
  ]
});

const AnalysisSchema = new Schema<IAnalysis>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    resumeId: {
      type: Schema.Types.ObjectId,
      ref: 'Resume',
      required: true
    },
    targetRoleId: {
      type: String,
      required: true
    },
    targetRoleName: {
      type: String,
      required: true
    },
    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    matchedSkills: [SkillSchema],
    missingSkills: [SkillSchema],
    recommendedRoles: [RecommendedRoleSchema],
    learningRoadmap: [WeekPlanSchema]
  },
  {
    timestamps: true
  }
);

// Index for faster queries
AnalysisSchema.index({ userId: 1, createdAt: -1 });

export const Analysis = mongoose.model<IAnalysis>('Analysis', AnalysisSchema);

