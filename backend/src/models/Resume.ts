import mongoose, { Document, Schema } from 'mongoose';

/**
 * Resume Model
 * Stores uploaded resume files and metadata
 */
export interface IResume extends Document {
  userId: mongoose.Types.ObjectId;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  createdAt: Date;
  updatedAt: Date;
}

const ResumeSchema = new Schema<IResume>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    path: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual field to map createdAt to uploadedAt for API consistency
ResumeSchema.virtual('uploadedAt').get(function() {
  return this.createdAt;
});

export const Resume = mongoose.model<IResume>('Resume', ResumeSchema);

