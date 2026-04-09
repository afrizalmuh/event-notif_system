import { Schema, model, Document, Types } from 'mongoose';

export interface IActivityLogDocument extends Document {
  userId: Types.ObjectId;
  action: 'LOGIN' | 'LOGOUT';
  timestamp: Date;
}

const activityLogSchema = new Schema<IActivityLogDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      enum: ['LOGIN', 'LOGOUT'],
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

export const ActivityLog = model<IActivityLogDocument>('ActivityLog', activityLogSchema);
