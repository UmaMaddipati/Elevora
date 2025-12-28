import mongoose, { Document, Schema } from 'mongoose';

/**
 * Role Model
 * Stores role definitions and required skills (can be synced from JSON)
 */
export interface IRole extends Document {
  roleId: string;
  roleName: string;
  description: string;
  requiredSkills: string[];
  category: string;
}

const RoleSchema = new Schema<IRole>(
  {
    roleId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    roleName: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    requiredSkills: [{
      type: String,
      required: true
    }],
    category: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

export const Role = mongoose.model<IRole>('Role', RoleSchema);

