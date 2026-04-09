import { Schema, model, Document, Types } from 'mongoose';

export interface IEventDocument extends Document {
  email: string;
  date: Date;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEventDocument>(
  {
    email: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

export const Event = model<IEventDocument>('Event', eventSchema);
