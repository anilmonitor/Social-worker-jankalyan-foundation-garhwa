import { Schema, model, models } from 'mongoose';

export interface IAdminUser {
  name: string;
  email: string;
  passwordHash: string;
  role: 'super_admin' | 'admin';
  isActive: boolean;
  addedBy?: string;
  lastNotifiedAt?: Date;
  createdAt: Date;
}

const AdminUserSchema = new Schema<IAdminUser>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: {
    type: String,
    enum: ['super_admin', 'admin'],
    default: 'admin',
  },
  isActive: { type: Boolean, default: true },
  addedBy: { type: String },
  lastNotifiedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

export default models.AdminUser || model<IAdminUser>('AdminUser', AdminUserSchema);
