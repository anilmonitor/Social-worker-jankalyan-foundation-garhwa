import { Schema, model, models } from 'mongoose';

export interface IFoodListing {
  donorName: string;
  foodType: 'Veg' | 'Non-Veg';
  description: string;
  quantity: number;
  location: {
    address: string;
    city?: string;
    lat: number;
    lng: number;
  };
  pickupStartTime: Date;
  pickupEndTime: Date;
  contactNumber: string;
  status: 'Available' | 'Accepted' | 'Completed';
  claimedBy?: string;
  claimedContact?: string;
  isVerified: boolean;
  createdAt: Date;
}

const FoodListingSchema = new Schema<IFoodListing>({
  donorName: { type: String, required: true },
  foodType: { type: String, enum: ['Veg', 'Non-Veg'], required: true },
  description: { type: String, required: true },
  quantity: { type: Number, required: true },
  location: {
    address: { type: String, required: true },
    city: { type: String },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  pickupStartTime: { type: Date, required: true },
  pickupEndTime: { type: Date, required: true },
  contactNumber: { type: String, required: true },
  status: {
    type: String,
    enum: ['Available', 'Accepted', 'Completed'],
    default: 'Available',
  },
  claimedBy: { type: String },
  claimedContact: { type: String },
  isVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default models.FoodListing || model<IFoodListing>('FoodListing', FoodListingSchema);
