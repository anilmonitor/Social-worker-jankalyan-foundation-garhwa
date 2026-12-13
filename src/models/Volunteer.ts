import mongoose, { Schema, model, models } from 'mongoose';

export interface IVolunteer {
  name: string;
  email?: string;
  phone: string;
  city: string;
  interests: 'distribution' | 'verification' | 'awareness' | 'tech';
  availability?: string;
  profileImage?: string;
  isActive: boolean;
  status: 'Pending' | 'Active' | 'Paused';
  assignedTasks: mongoose.Types.ObjectId[];
  createdAt: Date;
}

const VolunteerSchema = new Schema<IVolunteer>({
  name: { type: String, required: true },
  email: { type: String },
  phone: { type: String, required: true, unique: true },
  city: { type: String, required: true },
  interests: {
    type: String,
    enum: ['distribution', 'verification', 'awareness', 'tech'],
    default: 'distribution',
  },
  availability: { type: String, default: 'Weekends' },
  profileImage: { type: String },
  isActive: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ['Pending', 'Active', 'Paused'],
    default: 'Pending',
  },
  assignedTasks: [{ type: Schema.Types.ObjectId, ref: 'FoodListing' }],
  createdAt: { type: Date, default: Date.now },
});

export default models.Volunteer || model<IVolunteer>('Volunteer', VolunteerSchema);
