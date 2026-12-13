import { Schema, model, models } from 'mongoose';

export interface IDonation {
  name: string;
  amount: number;
  city: string;
  profileImage?: string;
  message?: string;
  paymentMethod?: 'UPI' | 'Card' | 'NetBanking' | 'Cash';
  isAnonymous: boolean;
  createdAt: Date;
}

const DonationSchema = new Schema<IDonation>({
  name: { type: String, default: 'Anonymous' },
  amount: { type: Number, required: true, min: 10 },
  city: { type: String, required: true },
  profileImage: { type: String },
  message: { type: String, maxlength: 240 },
  paymentMethod: {
    type: String,
    enum: ['UPI', 'Card', 'NetBanking', 'Cash'],
    default: 'UPI',
  },
  isAnonymous: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default models.Donation || model<IDonation>('Donation', DonationSchema);
