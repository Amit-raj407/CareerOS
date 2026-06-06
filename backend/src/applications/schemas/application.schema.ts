import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ApplicationDocument = Application & Document;

@Schema({ timestamps: true, collection: 'applications' })
export class Application {
  @Prop({ required: true })
  companyName: string;

  @Prop({ required: true })
  role: string;

  @Prop()
  salaryRange?: string;

  @Prop()
  location?: string;

  @Prop({ required: true, enum: ['remote', 'hybrid', 'onsite'], default: 'remote' })
  locationType: string;

  @Prop()
  jobUrl?: string;

  @Prop({ required: true })
  appliedDate: string;

  @Prop({
    required: true,
    enum: ['wishlist', 'applied', 'phone', 'interview', 'offer', 'rejected'],
    default: 'wishlist',
  })
  phase: string;

  @Prop({
    required: true,
    enum: ['active', 'offered', 'rejected', 'ghosted', 'withdrawn'],
    default: 'active',
  })
  status: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop()
  notes?: string;

  @Prop({
    type: [
      {
        _id: { type: Types.ObjectId, auto: true },
        title: String,
        completed: { type: Boolean, default: false },
        dueDate: String,
      },
    ],
    default: [],
  })
  tasks: { _id: Types.ObjectId; title: string; completed: boolean; dueDate?: string }[];

  @Prop({
    type: [
      {
        _id: { type: Types.ObjectId, auto: true },
        name: String,
        role: String,
        email: String,
        phone: String,
        notes: String,
      },
    ],
    default: [],
  })
  contacts: {
    _id: Types.ObjectId;
    name: string;
    role?: string;
    email?: string;
    phone?: string;
    notes?: string;
  }[];

  @Prop({
    type: [
      {
        _id: { type: Types.ObjectId, auto: true },
        title: String,
        date: String,
        type: {
          type: String,
          enum: ['phone', 'video', 'onsite', 'take-home', 'other'],
        },
        completed: { type: Boolean, default: false },
        notes: String,
      },
    ],
    default: [],
  })
  interviews: {
    _id: Types.ObjectId;
    title: string;
    date: string;
    type: string;
    completed: boolean;
    notes?: string;
  }[];
}

export const ApplicationSchema = SchemaFactory.createForClass(Application);
