export type PaymentMethod = 'UPI' | 'Card' | 'NetBanking' | 'Cash';

export interface DonationRecord {
  _id: string;
  name: string;
  amount: number;
  city: string;
  profileImage?: string;
  message?: string;
  paymentMethod?: PaymentMethod;
  isAnonymous: boolean;
  createdAt: string;
}

export interface TopDonorRecord {
  _id: string;
  totalAmount: number;
  donationCount: number;
  lastImage?: string;
  city?: string;
}

export type ExpenseCategory =
  | 'Meals'
  | 'Groceries'
  | 'Logistics'
  | 'Packaging'
  | 'Community Kitchen';

export interface ExpenseRecord {
  _id: string;
  amount: number;
  purpose: string;
  category?: ExpenseCategory;
  peopleServed: number;
  location: string;
  proofImage?: string;
  date: string;
  createdAt: string;
}

export type FoodType = 'Veg' | 'Non-Veg';
export type FoodStatus = 'Available' | 'Accepted' | 'Completed';

export interface FoodLocation {
  address: string;
  city?: string;
  lat: number;
  lng: number;
}

export interface FoodListingRecord {
  _id: string;
  donorName: string;
  foodType: FoodType;
  description: string;
  quantity: number;
  location: FoodLocation;
  pickupStartTime: string;
  pickupEndTime: string;
  contactNumber: string;
  status: FoodStatus;
  claimedBy?: string;
  claimedContact?: string;
  isVerified: boolean;
  createdAt: string;
}

export type VolunteerInterest = 'distribution' | 'verification' | 'awareness' | 'tech';
export type VolunteerStatus = 'Pending' | 'Active' | 'Paused';

export interface VolunteerRecord {
  _id: string;
  name: string;
  email?: string;
  phone: string;
  city: string;
  interests: VolunteerInterest;
  availability?: string;
  profileImage?: string;
  isActive: boolean;
  status: VolunteerStatus;
  assignedTasks: string[];
  createdAt: string;
}

export type AdminRole = 'super_admin' | 'admin';

export interface AdminUserRecord {
  _id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  addedBy?: string;
  lastNotifiedAt?: string;
  createdAt: string;
}

export interface CityImpactRecord {
  city: string;
  mealsServed: number;
  donors: number;
  volunteers: number;
  drives: number;
}

export interface StatsRecord {
  totalDonations: number;
  totalExpenses: number;
  balance: number;
  mealsServed: number;
  donorCount: number;
  citiesCovered: number;
  activeFoodListings: number;
  pendingFoodListings: number;
  activeVolunteers: number;
  totalVolunteers: number;
  storageMode: 'mongodb' | 'local';
  cityImpact: CityImpactRecord[];
  recentExpenses: ExpenseRecord[];
}
