import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import dbConnect, { isMongoConfigured } from '@/lib/db';
import { getAdminConfig, hashPassword, verifyPassword } from '@/lib/auth';
import AdminUser from '@/models/AdminUser';
import Donation from '@/models/Donation';
import Expense from '@/models/Expense';
import FoodListing from '@/models/FoodListing';
import Volunteer from '@/models/Volunteer';
import type {
  AdminRole,
  AdminUserRecord,
  CityImpactRecord,
  DonationRecord,
  ExpenseCategory,
  ExpenseRecord,
  FoodListingRecord,
  FoodStatus,
  FoodType,
  PaymentMethod,
  StatsRecord,
  TopDonorRecord,
  VolunteerInterest,
  VolunteerRecord,
  VolunteerStatus,
} from '@/types';

interface StoredLocalAdmin extends AdminUserRecord {
  passwordHash: string;
}

interface LocalDatabase {
  donations: DonationRecord[];
  expenses: ExpenseRecord[];
  foodListings: FoodListingRecord[];
  volunteers: VolunteerRecord[];
  admins?: StoredLocalAdmin[];
}

const DATA_DIR =
  process.env.VERCEL === '1'
    ? path.join(os.tmpdir(), 'annseva-data')
    : path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'annseva-db.json');

const globalForStore = globalThis as typeof globalThis & {
  annsevaMemoryStore?: LocalDatabase;
  mongoSeedPromise?: Promise<void>;
};

function makeId(): string {
  return crypto.randomBytes(12).toString('hex');
}

function buildInitialSeed(): LocalDatabase {
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;

  const donations: DonationRecord[] = [
    {
      _id: makeId(),
      name: 'Aarav Sharma',
      amount: 25000,
      city: 'Mumbai',
      paymentMethod: 'UPI',
      message: 'In memory of my grandfather — may no one sleep hungry.',
      isAnonymous: false,
      createdAt: new Date(now - 14 * day).toISOString(),
    },
    {
      _id: makeId(),
      name: 'Priya Deshmukh',
      amount: 18500,
      city: 'Pune',
      paymentMethod: 'Card',
      message: 'Happy to support AnnSeva weekend meal drives!',
      isAnonymous: false,
      createdAt: new Date(now - 11 * day).toISOString(),
    },
    {
      _id: makeId(),
      name: 'Rohan & Meera Kapoor',
      amount: 32000,
      city: 'Delhi',
      paymentMethod: 'NetBanking',
      message: 'Anniversary contribution for 1,600 warm meals.',
      isAnonymous: false,
      createdAt: new Date(now - 8 * day).toISOString(),
    },
    {
      _id: makeId(),
      name: 'Kavita Nair',
      amount: 12000,
      city: 'Bengaluru',
      paymentMethod: 'UPI',
      message: 'Keep spreading warmth across cities.',
      isAnonymous: false,
      createdAt: new Date(now - 6 * day).toISOString(),
    },
    {
      _id: makeId(),
      name: 'Vikramaditya Rao',
      amount: 15000,
      city: 'Hyderabad',
      paymentMethod: 'UPI',
      message: 'For hospital waiting-area dinner distribution.',
      isAnonymous: false,
      createdAt: new Date(now - 4 * day).toISOString(),
    },
    {
      _id: makeId(),
      name: 'Anonymous',
      amount: 10000,
      city: 'Jaipur',
      paymentMethod: 'UPI',
      isAnonymous: true,
      createdAt: new Date(now - 3 * day).toISOString(),
    },
    {
      _id: makeId(),
      name: 'Sneha Chatterjee',
      amount: 8500,
      city: 'Kolkata',
      paymentMethod: 'Card',
      message: 'Every single meal counts.',
      isAnonymous: false,
      createdAt: new Date(now - 2 * day).toISOString(),
    },
    {
      _id: makeId(),
      name: 'Arjun Patel',
      amount: 6500,
      city: 'Ahmedabad',
      paymentMethod: 'UPI',
      message: 'Grateful for 100% transparent reporting.',
      isAnonymous: false,
      createdAt: new Date(now - 12 * hour).toISOString(),
    },
  ];

  const expenses: ExpenseRecord[] = [
    {
      _id: makeId(),
      amount: 13000,
      purpose: 'Evening Khichdi & Meal Seva — Ranka More, Garhwa',
      category: 'Meals',
      peopleServed: 650,
      location: 'Ranka More, Garhwa',
      proofImage: '/images/proof-garhwa.svg',
      date: new Date(now - 1 * day).toISOString(),
      createdAt: new Date(now - 1 * day).toISOString(),
    },
    {
      _id: makeId(),
      amount: 18400,
      purpose: 'Fresh Dal, Rice & Sabzi Meal Drive — LNJP Hospital Gate',
      category: 'Meals',
      peopleServed: 920,
      location: 'New Delhi',
      proofImage: '/images/proof-delhi.svg',
      date: new Date(now - 9 * day).toISOString(),
      createdAt: new Date(now - 9 * day).toISOString(),
    },
    {
      _id: makeId(),
      amount: 14600,
      purpose: 'Evening Community Thali Distribution — Dadar Station West',
      category: 'Community Kitchen',
      peopleServed: 730,
      location: 'Mumbai',
      proofImage: '/images/proof-mumbai.svg',
      date: new Date(now - 6 * day).toISOString(),
      createdAt: new Date(now - 6 * day).toISOString(),
    },
    {
      _id: makeId(),
      amount: 11200,
      purpose: 'Migrant Worker Shelter Nutrition Packets & Clean Water',
      category: 'Meals',
      peopleServed: 560,
      location: 'Hyderabad',
      proofImage: '/images/proof-hyderabad.svg',
      date: new Date(now - 4 * day).toISOString(),
      createdAt: new Date(now - 4 * day).toISOString(),
    },
    {
      _id: makeId(),
      amount: 9500,
      purpose: 'Monthly Dry Ration & Grain Kits for Elderly Families',
      category: 'Groceries',
      peopleServed: 410,
      location: 'Bengaluru',
      proofImage: '/images/proof-bengaluru.svg',
      date: new Date(now - 2 * day).toISOString(),
      createdAt: new Date(now - 2 * day).toISOString(),
    },
    {
      _id: makeId(),
      amount: 5800,
      purpose: 'Eco-friendly Containers & Insulated Food Transport',
      category: 'Logistics',
      peopleServed: 300,
      location: 'Pune',
      proofImage: '/images/proof-mumbai.svg',
      date: new Date(now - 1 * day).toISOString(),
      createdAt: new Date(now - 1 * day).toISOString(),
    },
  ];

  const foodListings: FoodListingRecord[] = [
    {
      _id: makeId(),
      donorName: 'Jankalyan Community Kitchen — Ranka More',
      foodType: 'Veg',
      description: 'Freshly cooked Chawal, Dal Tadka, Sabzi & Roti packets ready for Garhwa distribution',
      quantity: 95,
      location: {
        address: 'Near Ranka More Chowk, Garhwa, Jharkhand',
        city: 'Garhwa',
        lat: 24.1604,
        lng: 83.8058,
      },
      pickupStartTime: new Date(now + 30 * 60 * 1000).toISOString(),
      pickupEndTime: new Date(now + 5 * hour).toISOString(),
      contactNumber: '+91 98351 40219',
      status: 'Available',
      isVerified: true,
      createdAt: new Date(now - 1 * hour).toISOString(),
    },
    {
      _id: makeId(),
      donorName: 'Annapurna Caterers & Banquet',
      foodType: 'Veg',
      description: 'Freshly cooked Jeera Rice, Dal Tadka, Mix Veg & 120 Rotis (hygienically packed)',
      quantity: 85,
      location: {
        address: 'Shop 14, Linking Road, Bandra West, Mumbai',
        city: 'Mumbai',
        lat: 19.0607,
        lng: 72.8362,
      },
      pickupStartTime: new Date(now + 1 * hour).toISOString(),
      pickupEndTime: new Date(now + 5 * hour).toISOString(),
      contactNumber: '+91 98204 51230',
      status: 'Available',
      isVerified: true,
      createdAt: new Date(now - 2 * hour).toISOString(),
    },
    {
      _id: makeId(),
      donorName: 'TechPark Corporate Cafeteria',
      foodType: 'Veg',
      description: 'Surplus lunch trays — Steamed Rice, Rajma Masala, Curd & Gulab Jamun',
      quantity: 60,
      location: {
        address: 'Tower B, HITEC City Main Road, Madhapur, Hyderabad',
        city: 'Hyderabad',
        lat: 17.4435,
        lng: 78.3772,
      },
      pickupStartTime: new Date(now + 30 * 60 * 1000).toISOString(),
      pickupEndTime: new Date(now + 4 * hour).toISOString(),
      contactNumber: '+91 98490 77812',
      status: 'Available',
      isVerified: true,
      createdAt: new Date(now - 3 * hour).toISOString(),
    },
    {
      _id: makeId(),
      donorName: 'Spice Route Kitchen',
      foodType: 'Non-Veg',
      description: 'Packed Chicken Biryani & Raita boxes prepared for cancelled corporate event',
      quantity: 45,
      location: {
        address: '12th Main Road, Indiranagar, Bengaluru',
        city: 'Bengaluru',
        lat: 12.9716,
        lng: 77.6412,
      },
      pickupStartTime: new Date(now + 1 * hour).toISOString(),
      pickupEndTime: new Date(now + 6 * hour).toISOString(),
      contactNumber: '+91 99001 34821',
      status: 'Available',
      isVerified: true,
      createdAt: new Date(now - 4 * hour).toISOString(),
    },
    {
      _id: makeId(),
      donorName: 'Shree Ganesh Community Hall',
      foodType: 'Veg',
      description: 'Pure Veg Khichdi, Kadhi, Fruit Baskets & Mineral Water Bottles',
      quantity: 110,
      location: {
        address: 'Plot 22, Karol Bagh Central Market, New Delhi',
        city: 'Delhi',
        lat: 28.6517,
        lng: 77.1907,
      },
      pickupStartTime: new Date(now + 2 * hour).toISOString(),
      pickupEndTime: new Date(now + 7 * hour).toISOString(),
      contactNumber: '+91 98112 64509',
      status: 'Available',
      isVerified: true,
      createdAt: new Date(now - 5 * hour).toISOString(),
    },
    {
      _id: makeId(),
      donorName: 'Saffron Wedding Lawns',
      foodType: 'Veg',
      description: 'Evening celebration surplus — Paneer Butter Masala, Naan & Pulao containers',
      quantity: 140,
      location: {
        address: 'Baner High Street, Near Balewadi Phata, Pune',
        city: 'Pune',
        lat: 18.559,
        lng: 73.7868,
      },
      pickupStartTime: new Date(now + 2 * hour).toISOString(),
      pickupEndTime: new Date(now + 8 * hour).toISOString(),
      contactNumber: '+91 97650 88214',
      status: 'Available',
      isVerified: false,
      createdAt: new Date(now - 45 * 60 * 1000).toISOString(),
    },
  ];

  const volunteers: VolunteerRecord[] = [
    {
      _id: makeId(),
      name: 'Siddharth Verma',
      email: 'siddharth.v@example.in',
      phone: '+91 98104 22319',
      city: 'Delhi',
      interests: 'distribution',
      availability: 'Weekends & Evenings',
      isActive: true,
      status: 'Active',
      assignedTasks: [],
      createdAt: new Date(now - 20 * day).toISOString(),
    },
    {
      _id: makeId(),
      name: 'Ananya Kulkarni',
      email: 'ananya.k@example.in',
      phone: '+91 98220 91450',
      city: 'Mumbai',
      interests: 'verification',
      availability: 'Daily 6 PM - 9 PM',
      isActive: true,
      status: 'Active',
      assignedTasks: [],
      createdAt: new Date(now - 16 * day).toISOString(),
    },
    {
      _id: makeId(),
      name: 'Karthik Reddy',
      email: 'karthik.r@example.in',
      phone: '+91 98480 65120',
      city: 'Hyderabad',
      interests: 'distribution',
      availability: 'Flexible',
      isActive: true,
      status: 'Active',
      assignedTasks: [],
      createdAt: new Date(now - 10 * day).toISOString(),
    },
    {
      _id: makeId(),
      name: 'Divya Menon',
      email: 'divya.m@example.in',
      phone: '+91 98450 44210',
      city: 'Bengaluru',
      interests: 'awareness',
      availability: 'Saturdays & Sundays',
      isActive: true,
      status: 'Active',
      assignedTasks: [],
      createdAt: new Date(now - 7 * day).toISOString(),
    },
    {
      _id: makeId(),
      name: 'Pranav Joshi',
      email: 'pranav.j@example.in',
      phone: '+91 98231 50789',
      city: 'Pune',
      interests: 'distribution',
      availability: 'Evenings',
      isActive: false,
      status: 'Pending',
      assignedTasks: [],
      createdAt: new Date(now - 1 * day).toISOString(),
    },
  ];

  const { email: superEmail, password: superPassword } = getAdminConfig();
  const admins: StoredLocalAdmin[] = superPassword
    ? [
        {
          _id: makeId(),
          name: 'Super Admin',
          email: superEmail,
          passwordHash: hashPassword(superPassword),
          role: 'super_admin',
          isActive: true,
          addedBy: 'system-seed',
          createdAt: new Date(now - 30 * day).toISOString(),
        },
      ]
    : [];

  return { donations, expenses, foodListings, volunteers, admins };
}

function readLocalDb(): LocalDatabase {
  if (globalForStore.annsevaMemoryStore) {
    if (!globalForStore.annsevaMemoryStore.admins) {
      globalForStore.annsevaMemoryStore.admins = buildInitialSeed().admins;
    }
    return globalForStore.annsevaMemoryStore;
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as LocalDatabase;
      if (!parsed.admins || parsed.admins.length === 0) {
        parsed.admins = buildInitialSeed().admins;
        writeLocalDb(parsed);
      }
      globalForStore.annsevaMemoryStore = parsed;
      return parsed;
    }
  } catch (err) {
    console.warn('Could not read local DB file, initializing seed:', err);
  }

  const seeded = buildInitialSeed();
  writeLocalDb(seeded);
  return seeded;
}

async function ensureMongoSeeded(): Promise<void> {
  if (!isMongoConfigured()) return;
  if (!globalForStore.mongoSeedPromise) {
    globalForStore.mongoSeedPromise = (async () => {
      await dbConnect();
      const { email: superEmail, password: superPassword } = getAdminConfig();
      const existingSuper = await AdminUser.findOne({ email: superEmail });
      if (!existingSuper && superPassword) {
        await AdminUser.create({
          name: 'Super Admin',
          email: superEmail,
          passwordHash: hashPassword(superPassword),
          role: 'super_admin',
          isActive: true,
          addedBy: 'system-seed',
        });
      } else if (existingSuper && (existingSuper.role !== 'super_admin' || !existingSuper.isActive)) {
        existingSuper.role = 'super_admin';
        existingSuper.isActive = true;
        await existingSuper.save();
      }

      const [donCount, expCount, foodCount, volCount] = await Promise.all([
        Donation.countDocuments(),
        Expense.countDocuments(),
        FoodListing.countDocuments(),
        Volunteer.countDocuments(),
      ]);

      if (donCount === 0 && expCount === 0 && foodCount === 0 && volCount === 0) {
        const seed = buildInitialSeed();
        await Promise.all([
          Donation.insertMany(
            seed.donations.map(({ _id: _omit, ...rest }) => {
              void _omit;
              return { ...rest, createdAt: new Date(rest.createdAt) };
            })
          ),
          Expense.insertMany(
            seed.expenses.map(({ _id: _omit, ...rest }) => {
              void _omit;
              return {
                ...rest,
                date: new Date(rest.date),
                createdAt: new Date(rest.createdAt),
              };
            })
          ),
          FoodListing.insertMany(
            seed.foodListings.map(({ _id: _omit, ...rest }) => {
              void _omit;
              return {
                ...rest,
                pickupStartTime: new Date(rest.pickupStartTime),
                pickupEndTime: new Date(rest.pickupEndTime),
                createdAt: new Date(rest.createdAt),
              };
            })
          ),
          Volunteer.insertMany(
            seed.volunteers.map(({ _id: _omit, ...rest }) => {
              void _omit;
              return { ...rest, createdAt: new Date(rest.createdAt) };
            })
          ),
        ]);
      }
    })().catch((err) => {
      globalForStore.mongoSeedPromise = undefined;
      throw err;
    });
  }
  await globalForStore.mongoSeedPromise;
}

function writeLocalDb(db: LocalDatabase): void {
  globalForStore.annsevaMemoryStore = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.warn('Local DB disk write skipped (using memory store):', err);
  }
}

function toIso(val: Date | string | undefined): string {
  if (!val) return new Date().toISOString();
  return typeof val === 'string' ? val : new Date(val).toISOString();
}

export async function getStorageMode(): Promise<'mongodb' | 'local'> {
  if (!isMongoConfigured()) return 'local';
  try {
    await dbConnect();
    return 'mongodb';
  } catch (err) {
    console.error('MongoDB connection check failed:', err);
    return 'local';
  }
}

// ---------------- DONATIONS ----------------

export async function listDonations(options?: {
  limit?: number;
  city?: string;
  search?: string;
}): Promise<{ donations: DonationRecord[]; topDonors: TopDonorRecord[]; totalCount: number }> {
  const limit = options?.limit ?? 50;
  const cityFilter = options?.city?.trim().toLowerCase();
  const searchFilter = options?.search?.trim().toLowerCase();

  if (isMongoConfigured()) {
    await dbConnect();
    const query: Record<string, unknown> = {};
    if (cityFilter) {
      query.city = { $regex: options?.city?.trim(), $options: 'i' };
    }
    if (searchFilter) {
      query.$or = [
        { name: { $regex: options?.search?.trim(), $options: 'i' } },
        { city: { $regex: options?.search?.trim(), $options: 'i' } },
      ];
    }

    const [docs, totalCount, topAgg] = await Promise.all([
      Donation.find(query).sort({ createdAt: -1 }).limit(limit).lean(),
      Donation.countDocuments(query),
      Donation.aggregate([
        { $match: { isAnonymous: { $ne: true } } },
        {
          $group: {
            _id: '$name',
            totalAmount: { $sum: '$amount' },
            donationCount: { $sum: 1 },
            lastImage: { $first: '$profileImage' },
            city: { $first: '$city' },
          },
        },
        { $sort: { totalAmount: -1 } },
        { $limit: 8 },
      ]),
    ]);

    const donations: DonationRecord[] = docs.map((d) => ({
      _id: String(d._id),
      name: d.name,
      amount: d.amount,
      city: d.city,
      profileImage: d.profileImage,
      message: d.message,
      paymentMethod: (d.paymentMethod as PaymentMethod) || 'UPI',
      isAnonymous: Boolean(d.isAnonymous),
      createdAt: toIso(d.createdAt),
    }));

    return { donations, topDonors: topAgg as TopDonorRecord[], totalCount };
  }

  const db = readLocalDb();
  let filtered = [...db.donations].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (cityFilter) {
    filtered = filtered.filter((d) => d.city.toLowerCase().includes(cityFilter));
  }
  if (searchFilter) {
    filtered = filtered.filter(
      (d) =>
        d.name.toLowerCase().includes(searchFilter) ||
        d.city.toLowerCase().includes(searchFilter)
    );
  }

  const donorMap = new Map<string, TopDonorRecord>();
  for (const d of db.donations) {
    if (d.isAnonymous || d.name === 'Anonymous') continue;
    const existing = donorMap.get(d.name);
    if (existing) {
      existing.totalAmount += d.amount;
      existing.donationCount += 1;
      if (d.profileImage) existing.lastImage = d.profileImage;
    } else {
      donorMap.set(d.name, {
        _id: d.name,
        totalAmount: d.amount,
        donationCount: 1,
        lastImage: d.profileImage,
        city: d.city,
      });
    }
  }

  const topDonors = Array.from(donorMap.values())
    .sort((a, b) => b.totalAmount - a.totalAmount)
    .slice(0, 8);

  return {
    donations: filtered.slice(0, limit),
    topDonors,
    totalCount: filtered.length,
  };
}

export async function createDonation(input: {
  name?: string;
  amount: number;
  city: string;
  profileImage?: string;
  message?: string;
  paymentMethod?: PaymentMethod;
  isAnonymous?: boolean;
}): Promise<DonationRecord> {
  const cleanName = input.isAnonymous
    ? 'Anonymous'
    : input.name?.trim() || 'Kind Supporter';
  const cleanCity = input.city.trim();

  if (isMongoConfigured()) {
    await dbConnect();
    const created = await Donation.create({
      name: cleanName,
      amount: input.amount,
      city: cleanCity,
      profileImage: input.profileImage?.trim() || undefined,
      message: input.message?.trim() || undefined,
      paymentMethod: input.paymentMethod || 'UPI',
      isAnonymous: Boolean(input.isAnonymous),
    });

    return {
      _id: String(created._id),
      name: created.name,
      amount: created.amount,
      city: created.city,
      profileImage: created.profileImage,
      message: created.message,
      paymentMethod: created.paymentMethod as PaymentMethod,
      isAnonymous: Boolean(created.isAnonymous),
      createdAt: toIso(created.createdAt),
    };
  }

  const db = readLocalDb();
  const newDonation: DonationRecord = {
    _id: makeId(),
    name: cleanName,
    amount: input.amount,
    city: cleanCity,
    profileImage: input.profileImage?.trim() || undefined,
    message: input.message?.trim() || undefined,
    paymentMethod: input.paymentMethod || 'UPI',
    isAnonymous: Boolean(input.isAnonymous),
    createdAt: new Date().toISOString(),
  };
  db.donations.unshift(newDonation);
  writeLocalDb(db);
  return newDonation;
}

export async function removeDonation(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await dbConnect();
    const res = await Donation.findByIdAndDelete(id);
    return Boolean(res);
  }
  const db = readLocalDb();
  const before = db.donations.length;
  db.donations = db.donations.filter((d) => d._id !== id);
  writeLocalDb(db);
  return db.donations.length < before;
}

// ---------------- EXPENSES ----------------

export async function listExpenses(options?: {
  city?: string;
  category?: string;
}): Promise<ExpenseRecord[]> {
  const cityFilter = options?.city?.trim().toLowerCase();
  const catFilter = options?.category?.trim();

  if (isMongoConfigured()) {
    await dbConnect();
    const query: Record<string, unknown> = {};
    if (cityFilter) {
      query.location = { $regex: options?.city?.trim(), $options: 'i' };
    }
    if (catFilter && catFilter !== 'All') {
      query.category = catFilter;
    }
    const docs = await Expense.find(query).sort({ date: -1, createdAt: -1 }).lean();
    return docs.map((e) => ({
      _id: String(e._id),
      amount: e.amount,
      purpose: e.purpose,
      category: (e.category as ExpenseCategory) || 'Meals',
      peopleServed: e.peopleServed,
      location: e.location,
      proofImage: e.proofImage,
      date: toIso(e.date),
      createdAt: toIso(e.createdAt),
    }));
  }

  const db = readLocalDb();
  let list = [...db.expenses].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  if (cityFilter) {
    list = list.filter((e) => e.location.toLowerCase().includes(cityFilter));
  }
  if (catFilter && catFilter !== 'All') {
    list = list.filter((e) => (e.category || 'Meals') === catFilter);
  }
  return list;
}

export async function createExpense(input: {
  amount: number;
  purpose: string;
  category?: ExpenseCategory;
  peopleServed: number;
  location: string;
  proofImage?: string;
  date?: string;
}): Promise<ExpenseRecord> {
  if (isMongoConfigured()) {
    await dbConnect();
    const created = await Expense.create({
      amount: input.amount,
      purpose: input.purpose.trim(),
      category: input.category || 'Meals',
      peopleServed: input.peopleServed,
      location: input.location.trim(),
      proofImage: input.proofImage?.trim() || undefined,
      date: input.date ? new Date(input.date) : new Date(),
    });
    return {
      _id: String(created._id),
      amount: created.amount,
      purpose: created.purpose,
      category: created.category as ExpenseCategory,
      peopleServed: created.peopleServed,
      location: created.location,
      proofImage: created.proofImage,
      date: toIso(created.date),
      createdAt: toIso(created.createdAt),
    };
  }

  const db = readLocalDb();
  const created: ExpenseRecord = {
    _id: makeId(),
    amount: input.amount,
    purpose: input.purpose.trim(),
    category: input.category || 'Meals',
    peopleServed: input.peopleServed,
    location: input.location.trim(),
    proofImage: input.proofImage?.trim() || undefined,
    date: input.date ? new Date(input.date).toISOString() : new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  db.expenses.unshift(created);
  writeLocalDb(db);
  return created;
}

export async function updateExpense(
  id: string,
  updates: Partial<{
    amount: number;
    purpose: string;
    category: ExpenseCategory;
    peopleServed: number;
    location: string;
    proofImage: string;
    date: string;
  }>
): Promise<ExpenseRecord | null> {
  if (isMongoConfigured()) {
    await dbConnect();
    const payload: Record<string, unknown> = { ...updates };
    if (updates.date) payload.date = new Date(updates.date);
    const updated = await Expense.findByIdAndUpdate(id, payload, { new: true }).lean();
    if (!updated) return null;
    return {
      _id: String(updated._id),
      amount: updated.amount,
      purpose: updated.purpose,
      category: (updated.category as ExpenseCategory) || 'Meals',
      peopleServed: updated.peopleServed,
      location: updated.location,
      proofImage: updated.proofImage,
      date: toIso(updated.date),
      createdAt: toIso(updated.createdAt),
    };
  }

  const db = readLocalDb();
  const idx = db.expenses.findIndex((e) => e._id === id);
  if (idx === -1) return null;
  const current = db.expenses[idx];
  const next: ExpenseRecord = {
    ...current,
    ...updates,
    date: updates.date ? new Date(updates.date).toISOString() : current.date,
  };
  db.expenses[idx] = next;
  writeLocalDb(db);
  return next;
}

export async function removeExpense(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await dbConnect();
    const res = await Expense.findByIdAndDelete(id);
    return Boolean(res);
  }
  const db = readLocalDb();
  const before = db.expenses.length;
  db.expenses = db.expenses.filter((e) => e._id !== id);
  writeLocalDb(db);
  return db.expenses.length < before;
}

// ---------------- FOOD LISTINGS ----------------

export async function listFoodListings(options?: {
  city?: string;
  foodType?: string;
  includeUnverified?: boolean;
  includeAllStatuses?: boolean;
}): Promise<FoodListingRecord[]> {
  const cityFilter = options?.city?.trim().toLowerCase();
  const foodType = options?.foodType?.trim();

  if (isMongoConfigured()) {
    await dbConnect();
    const query: Record<string, unknown> = {};
    if (!options?.includeAllStatuses) {
      query.status = { $in: ['Available', 'Accepted'] };
    }
    if (!options?.includeUnverified) {
      query.isVerified = true;
    }
    if (foodType && foodType !== 'All') {
      query.foodType = foodType;
    }
    if (cityFilter) {
      query.$or = [
        { 'location.address': { $regex: options?.city?.trim(), $options: 'i' } },
        { 'location.city': { $regex: options?.city?.trim(), $options: 'i' } },
        { description: { $regex: options?.city?.trim(), $options: 'i' } },
      ];
    }

    const docs = await FoodListing.find(query).sort({ createdAt: -1 }).lean();
    return docs.map((item) => ({
      _id: String(item._id),
      donorName: item.donorName,
      foodType: item.foodType as FoodType,
      description: item.description,
      quantity: item.quantity,
      location: item.location,
      pickupStartTime: toIso(item.pickupStartTime),
      pickupEndTime: toIso(item.pickupEndTime),
      contactNumber: item.contactNumber,
      status: item.status as FoodStatus,
      claimedBy: item.claimedBy,
      claimedContact: item.claimedContact,
      isVerified: Boolean(item.isVerified),
      createdAt: toIso(item.createdAt),
    }));
  }

  const db = readLocalDb();
  let list = [...db.foodListings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (!options?.includeAllStatuses) {
    list = list.filter((item) => item.status === 'Available' || item.status === 'Accepted');
  }
  if (!options?.includeUnverified) {
    list = list.filter((item) => item.isVerified);
  }
  if (foodType && foodType !== 'All') {
    list = list.filter((item) => item.foodType === foodType);
  }
  if (cityFilter) {
    list = list.filter(
      (item) =>
        item.location.address.toLowerCase().includes(cityFilter) ||
        (item.location.city || '').toLowerCase().includes(cityFilter) ||
        item.description.toLowerCase().includes(cityFilter)
    );
  }
  return list;
}

export async function createFoodListing(input: {
  donorName: string;
  foodType: FoodType;
  description: string;
  quantity: number;
  location: { address: string; city?: string; lat: number; lng: number };
  pickupStartTime: string | Date;
  pickupEndTime: string | Date;
  contactNumber: string;
  isVerified?: boolean;
}): Promise<FoodListingRecord> {
  if (isMongoConfigured()) {
    await dbConnect();
    const created = await FoodListing.create({
      donorName: input.donorName.trim(),
      foodType: input.foodType,
      description: input.description.trim(),
      quantity: input.quantity,
      location: {
        address: input.location.address.trim(),
        city: input.location.city?.trim() || undefined,
        lat: input.location.lat,
        lng: input.location.lng,
      },
      pickupStartTime: new Date(input.pickupStartTime),
      pickupEndTime: new Date(input.pickupEndTime),
      contactNumber: input.contactNumber.trim(),
      status: 'Available',
      isVerified: Boolean(input.isVerified),
    });

    return {
      _id: String(created._id),
      donorName: created.donorName,
      foodType: created.foodType as FoodType,
      description: created.description,
      quantity: created.quantity,
      location: created.location,
      pickupStartTime: toIso(created.pickupStartTime),
      pickupEndTime: toIso(created.pickupEndTime),
      contactNumber: created.contactNumber,
      status: created.status as FoodStatus,
      isVerified: Boolean(created.isVerified),
      createdAt: toIso(created.createdAt),
    };
  }

  const db = readLocalDb();
  const created: FoodListingRecord = {
    _id: makeId(),
    donorName: input.donorName.trim(),
    foodType: input.foodType,
    description: input.description.trim(),
    quantity: input.quantity,
    location: {
      address: input.location.address.trim(),
      city: input.location.city?.trim() || undefined,
      lat: input.location.lat,
      lng: input.location.lng,
    },
    pickupStartTime: toIso(input.pickupStartTime),
    pickupEndTime: toIso(input.pickupEndTime),
    contactNumber: input.contactNumber.trim(),
    status: 'Available',
    isVerified: Boolean(input.isVerified),
    createdAt: new Date().toISOString(),
  };
  db.foodListings.unshift(created);
  writeLocalDb(db);
  return created;
}

export async function claimFoodListing(
  id: string,
  claimedBy: string,
  claimedContact: string
): Promise<{ listing: FoodListingRecord | null; error?: string }> {
  if (isMongoConfigured()) {
    await dbConnect();
    const existing = await FoodListing.findById(id);
    if (!existing) return { listing: null, error: 'Listing not found' };
    if (!existing.isVerified) return { listing: null, error: 'Listing is pending verification' };
    if (existing.status !== 'Available') {
      return { listing: null, error: 'This meal pickup has already been claimed' };
    }
    existing.status = 'Accepted';
    existing.claimedBy = claimedBy.trim();
    existing.claimedContact = claimedContact.trim();
    await existing.save();

    return {
      listing: {
        _id: String(existing._id),
        donorName: existing.donorName,
        foodType: existing.foodType as FoodType,
        description: existing.description,
        quantity: existing.quantity,
        location: existing.location,
        pickupStartTime: toIso(existing.pickupStartTime),
        pickupEndTime: toIso(existing.pickupEndTime),
        contactNumber: existing.contactNumber,
        status: existing.status as FoodStatus,
        claimedBy: existing.claimedBy,
        claimedContact: existing.claimedContact,
        isVerified: Boolean(existing.isVerified),
        createdAt: toIso(existing.createdAt),
      },
    };
  }

  const db = readLocalDb();
  const idx = db.foodListings.findIndex((item) => item._id === id);
  if (idx === -1) return { listing: null, error: 'Listing not found' };
  const current = db.foodListings[idx];
  if (!current.isVerified) return { listing: null, error: 'Listing is pending verification' };
  if (current.status !== 'Available') {
    return { listing: null, error: 'This meal pickup has already been claimed' };
  }
  const updated: FoodListingRecord = {
    ...current,
    status: 'Accepted',
    claimedBy: claimedBy.trim(),
    claimedContact: claimedContact.trim(),
  };
  db.foodListings[idx] = updated;
  writeLocalDb(db);
  return { listing: updated };
}

export async function updateFoodListing(
  id: string,
  updates: Partial<{
    isVerified: boolean;
    status: FoodStatus;
    claimedBy: string;
    claimedContact: string;
  }>
): Promise<FoodListingRecord | null> {
  if (isMongoConfigured()) {
    await dbConnect();
    const updated = await FoodListing.findByIdAndUpdate(id, updates, { new: true }).lean();
    if (!updated) return null;
    return {
      _id: String(updated._id),
      donorName: updated.donorName,
      foodType: updated.foodType as FoodType,
      description: updated.description,
      quantity: updated.quantity,
      location: updated.location,
      pickupStartTime: toIso(updated.pickupStartTime),
      pickupEndTime: toIso(updated.pickupEndTime),
      contactNumber: updated.contactNumber,
      status: updated.status as FoodStatus,
      claimedBy: updated.claimedBy,
      claimedContact: updated.claimedContact,
      isVerified: Boolean(updated.isVerified),
      createdAt: toIso(updated.createdAt),
    };
  }

  const db = readLocalDb();
  const idx = db.foodListings.findIndex((item) => item._id === id);
  if (idx === -1) return null;
  const updated: FoodListingRecord = { ...db.foodListings[idx], ...updates };
  db.foodListings[idx] = updated;
  writeLocalDb(db);
  return updated;
}

export async function removeFoodListing(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await dbConnect();
    const res = await FoodListing.findByIdAndDelete(id);
    return Boolean(res);
  }
  const db = readLocalDb();
  const before = db.foodListings.length;
  db.foodListings = db.foodListings.filter((item) => item._id !== id);
  writeLocalDb(db);
  return db.foodListings.length < before;
}

// ---------------- VOLUNTEERS ----------------

export async function listVolunteers(): Promise<VolunteerRecord[]> {
  if (isMongoConfigured()) {
    await dbConnect();
    const docs = await Volunteer.find().sort({ createdAt: -1 }).lean();
    return docs.map((v) => ({
      _id: String(v._id),
      name: v.name,
      email: v.email,
      phone: v.phone,
      city: v.city,
      interests: (v.interests as VolunteerInterest) || 'distribution',
      availability: v.availability,
      profileImage: v.profileImage,
      isActive: Boolean(v.isActive),
      status: (v.status as VolunteerStatus) || (v.isActive ? 'Active' : 'Pending'),
      assignedTasks: (v.assignedTasks || []).map(String),
      createdAt: toIso(v.createdAt),
    }));
  }

  const db = readLocalDb();
  return [...db.volunteers].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getPublicVolunteerSummary(): Promise<{
  totalVolunteers: number;
  activeVolunteers: number;
  cities: string[];
}> {
  const volunteers = await listVolunteers();
  const active = volunteers.filter((v) => v.isActive || v.status === 'Active');
  const cities = Array.from(new Set(volunteers.map((v) => v.city.trim()).filter(Boolean)));
  return {
    totalVolunteers: volunteers.length,
    activeVolunteers: active.length,
    cities,
  };
}

export async function createVolunteer(input: {
  name: string;
  email?: string;
  phone: string;
  city: string;
  interests?: VolunteerInterest;
  availability?: string;
}): Promise<{ volunteer?: VolunteerRecord; duplicate?: boolean }> {
  const normalizedPhone = input.phone.replace(/\s+/g, ' ').trim();

  if (isMongoConfigured()) {
    await dbConnect();
    const existing = await Volunteer.findOne({ phone: normalizedPhone }).lean();
    if (existing) {
      return { duplicate: true };
    }
    const created = await Volunteer.create({
      name: input.name.trim(),
      email: input.email?.trim() || undefined,
      phone: normalizedPhone,
      city: input.city.trim(),
      interests: input.interests || 'distribution',
      availability: input.availability?.trim() || 'Weekends',
      isActive: false,
      status: 'Pending',
    });

    return {
      volunteer: {
        _id: String(created._id),
        name: created.name,
        email: created.email,
        phone: created.phone,
        city: created.city,
        interests: created.interests as VolunteerInterest,
        availability: created.availability,
        isActive: Boolean(created.isActive),
        status: (created.status as VolunteerStatus) || 'Pending',
        assignedTasks: [],
        createdAt: toIso(created.createdAt),
      },
    };
  }

  const db = readLocalDb();
  const phoneDigits = normalizedPhone.replace(/\D/g, '');
  const duplicate = db.volunteers.some(
    (v) => v.phone.replace(/\D/g, '') === phoneDigits && phoneDigits.length >= 6
  );
  if (duplicate) {
    return { duplicate: true };
  }

  const created: VolunteerRecord = {
    _id: makeId(),
    name: input.name.trim(),
    email: input.email?.trim() || undefined,
    phone: normalizedPhone,
    city: input.city.trim(),
    interests: input.interests || 'distribution',
    availability: input.availability?.trim() || 'Weekends',
    isActive: false,
    status: 'Pending',
    assignedTasks: [],
    createdAt: new Date().toISOString(),
  };
  db.volunteers.unshift(created);
  writeLocalDb(db);
  return { volunteer: created };
}

export async function updateVolunteer(
  id: string,
  updates: Partial<{
    status: VolunteerStatus;
    isActive: boolean;
    city: string;
    interests: VolunteerInterest;
  }>
): Promise<VolunteerRecord | null> {
  const nextStatus = updates.status;
  const normalizedUpdates = {
    ...updates,
    ...(nextStatus ? { isActive: nextStatus === 'Active' } : {}),
  };

  if (isMongoConfigured()) {
    await dbConnect();
    const updated = await Volunteer.findByIdAndUpdate(id, normalizedUpdates, { new: true }).lean();
    if (!updated) return null;
    return {
      _id: String(updated._id),
      name: updated.name,
      email: updated.email,
      phone: updated.phone,
      city: updated.city,
      interests: (updated.interests as VolunteerInterest) || 'distribution',
      availability: updated.availability,
      isActive: Boolean(updated.isActive),
      status: (updated.status as VolunteerStatus) || (updated.isActive ? 'Active' : 'Pending'),
      assignedTasks: (updated.assignedTasks || []).map(String),
      createdAt: toIso(updated.createdAt),
    };
  }

  const db = readLocalDb();
  const idx = db.volunteers.findIndex((v) => v._id === id);
  if (idx === -1) return null;
  const updated: VolunteerRecord = { ...db.volunteers[idx], ...normalizedUpdates };
  db.volunteers[idx] = updated;
  writeLocalDb(db);
  return updated;
}

export async function removeVolunteer(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await dbConnect();
    const res = await Volunteer.findByIdAndDelete(id);
    return Boolean(res);
  }
  const db = readLocalDb();
  const before = db.volunteers.length;
  db.volunteers = db.volunteers.filter((v) => v._id !== id);
  writeLocalDb(db);
  return db.volunteers.length < before;
}

// ---------------- STATS ----------------

function normalizeCityName(raw: string): string {
  const lower = raw.trim().toLowerCase();
  if (lower.includes('garhwa') || lower.includes('ranka')) return 'Garhwa';
  if (lower.includes('delhi')) return 'Delhi';
  if (lower.includes('mumbai')) return 'Mumbai';
  if (lower.includes('hyderabad')) return 'Hyderabad';
  if (lower.includes('bengaluru') || lower.includes('bangalore')) return 'Bengaluru';
  if (lower.includes('pune')) return 'Pune';
  if (lower.includes('kolkata')) return 'Kolkata';
  if (lower.includes('jaipur')) return 'Jaipur';
  if (lower.includes('ahmedabad')) return 'Ahmedabad';
  return raw.trim();
}

export async function seedDatabaseExplicitly(): Promise<{
  storageMode: 'mongodb' | 'local';
  superAdminEmail: string;
}> {
  const { email } = getAdminConfig();
  if (isMongoConfigured()) {
    globalForStore.mongoSeedPromise = undefined;
    await ensureMongoSeeded();
    return { storageMode: 'mongodb', superAdminEmail: email };
  }
  readLocalDb();
  return { storageMode: 'local', superAdminEmail: email };
}

export async function authenticateAdmin(
  emailInput: string,
  passwordInput: string
): Promise<{ authenticated: boolean; email?: string; role?: AdminRole; name?: string }> {
  const email = emailInput.trim().toLowerCase();
  const { email: superEmail, password: superPassword } = getAdminConfig();

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const user = await AdminUser.findOne({ email });
    if (!user || !user.isActive) {
      return { authenticated: false };
    }

    const matchesStored = verifyPassword(passwordInput, user.passwordHash);
    const matchesEnvSuper =
      Boolean(superPassword) && email === superEmail && passwordInput === superPassword;

    if (!matchesStored && matchesEnvSuper) {
      user.passwordHash = hashPassword(superPassword);
      await user.save();
    }

    if (!matchesStored && !matchesEnvSuper) {
      return { authenticated: false };
    }

    return {
      authenticated: true,
      email: user.email,
      role: user.role as AdminRole,
      name: user.name,
    };
  }

  const db = readLocalDb();
  const admins = db.admins || [];
  const idx = admins.findIndex((a) => a.email.toLowerCase() === email);
  if (idx === -1 || !admins[idx].isActive) {
    return { authenticated: false };
  }

  const matchesStored = verifyPassword(passwordInput, admins[idx].passwordHash);
  const matchesEnvSuper =
    Boolean(superPassword) && email === superEmail && passwordInput === superPassword;

  if (!matchesStored && matchesEnvSuper) {
    admins[idx].passwordHash = hashPassword(superPassword);
    writeLocalDb(db);
  }

  if (!matchesStored && !matchesEnvSuper) {
    return { authenticated: false };
  }

  return {
    authenticated: true,
    email: admins[idx].email,
    role: admins[idx].role,
    name: admins[idx].name,
  };
}

export async function listAdminUsers(): Promise<AdminUserRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await AdminUser.find().sort({ role: -1, createdAt: 1 }).lean();
    return docs.map((u) => ({
      _id: String(u._id),
      name: u.name,
      email: u.email,
      role: (u.role as AdminRole) || 'admin',
      isActive: Boolean(u.isActive),
      addedBy: u.addedBy,
      lastNotifiedAt: u.lastNotifiedAt ? toIso(u.lastNotifiedAt) : undefined,
      createdAt: toIso(u.createdAt),
    }));
  }

  const db = readLocalDb();
  return (db.admins || []).map((a) => ({
    _id: a._id,
    name: a.name,
    email: a.email,
    role: a.role,
    isActive: a.isActive,
    addedBy: a.addedBy,
    lastNotifiedAt: a.lastNotifiedAt,
    createdAt: a.createdAt,
  }));
}

export async function createAdminUser(input: {
  name: string;
  email: string;
  password: string;
  role: AdminRole;
  addedBy: string;
}): Promise<{ admin?: AdminUserRecord; duplicate?: boolean }> {
  const email = input.email.trim().toLowerCase();
  const passwordHash = hashPassword(input.password);

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const existing = await AdminUser.findOne({ email }).lean();
    if (existing) return { duplicate: true };
    const created = await AdminUser.create({
      name: input.name.trim(),
      email,
      passwordHash,
      role: input.role,
      isActive: true,
      addedBy: input.addedBy,
    });
    return {
      admin: {
        _id: String(created._id),
        name: created.name,
        email: created.email,
        role: created.role as AdminRole,
        isActive: Boolean(created.isActive),
        addedBy: created.addedBy,
        createdAt: toIso(created.createdAt),
      },
    };
  }

  const db = readLocalDb();
  const admins = db.admins || [];
  if (admins.some((a) => a.email.toLowerCase() === email)) {
    return { duplicate: true };
  }

  const created: StoredLocalAdmin = {
    _id: makeId(),
    name: input.name.trim(),
    email,
    passwordHash,
    role: input.role,
    isActive: true,
    addedBy: input.addedBy,
    createdAt: new Date().toISOString(),
  };
  admins.push(created);
  db.admins = admins;
  writeLocalDb(db);

  return {
    admin: {
      _id: created._id,
      name: created.name,
      email: created.email,
      role: created.role,
      isActive: created.isActive,
      addedBy: created.addedBy,
      createdAt: created.createdAt,
    },
  };
}

export async function updateAdminUser(
  id: string,
  updates: Partial<{
    isActive: boolean;
    role: AdminRole;
    password: string;
    lastNotifiedAt: Date;
  }>
): Promise<AdminUserRecord | null> {
  const payload: Record<string, unknown> = {};
  if (typeof updates.isActive === 'boolean') payload.isActive = updates.isActive;
  if (updates.role) payload.role = updates.role;
  if (updates.password) payload.passwordHash = hashPassword(updates.password);
  if (updates.lastNotifiedAt) payload.lastNotifiedAt = updates.lastNotifiedAt;

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const updated = await AdminUser.findByIdAndUpdate(id, payload, { new: true }).lean();
    if (!updated) return null;
    return {
      _id: String(updated._id),
      name: updated.name,
      email: updated.email,
      role: (updated.role as AdminRole) || 'admin',
      isActive: Boolean(updated.isActive),
      addedBy: updated.addedBy,
      lastNotifiedAt: updated.lastNotifiedAt ? toIso(updated.lastNotifiedAt) : undefined,
      createdAt: toIso(updated.createdAt),
    };
  }

  const db = readLocalDb();
  const admins = db.admins || [];
  const idx = admins.findIndex((a) => a._id === id);
  if (idx === -1) return null;
  if (typeof updates.isActive === 'boolean') admins[idx].isActive = updates.isActive;
  if (updates.role) admins[idx].role = updates.role;
  if (updates.password) admins[idx].passwordHash = hashPassword(updates.password);
  if (updates.lastNotifiedAt) {
    admins[idx].lastNotifiedAt = updates.lastNotifiedAt.toISOString();
  }
  db.admins = admins;
  writeLocalDb(db);

  const a = admins[idx];
  return {
    _id: a._id,
    name: a.name,
    email: a.email,
    role: a.role,
    isActive: a.isActive,
    addedBy: a.addedBy,
    lastNotifiedAt: a.lastNotifiedAt,
    createdAt: a.createdAt,
  };
}

export async function removeAdminUser(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const res = await AdminUser.findByIdAndDelete(id);
    return Boolean(res);
  }
  const db = readLocalDb();
  const admins = db.admins || [];
  const before = admins.length;
  db.admins = admins.filter((a) => a._id !== id);
  writeLocalDb(db);
  return db.admins.length < before;
}

export async function getStats(): Promise<StatsRecord> {
  const storageMode = await getStorageMode();
  if (storageMode === 'mongodb') {
    await ensureMongoSeeded();
  }
  const [{ donations }, expenses, foodListings, volunteers] = await Promise.all([
    listDonations({ limit: 500 }),
    listExpenses(),
    listFoodListings({ includeAllStatuses: true, includeUnverified: true }),
    listVolunteers(),
  ]);

  const totalDonations = donations.reduce((acc, d) => acc + d.amount, 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const mealsFromExpenses = expenses.reduce((acc, e) => acc + (e.peopleServed || 0), 0);
  const mealsFromSurplus = foodListings
    .filter((f) => f.isVerified)
    .reduce((acc, f) => acc + (f.quantity || 0), 0);

  const cityMap = new Map<string, CityImpactRecord>();
  const ensureCity = (name: string) => {
    const city = normalizeCityName(name);
    if (!city) return null;
    if (!cityMap.has(city)) {
      cityMap.set(city, { city, mealsServed: 0, donors: 0, volunteers: 0, drives: 0 });
    }
    return cityMap.get(city)!;
  };

  for (const d of donations) {
    const rec = ensureCity(d.city);
    if (rec) rec.donors += 1;
  }
  for (const e of expenses) {
    const rec = ensureCity(e.location);
    if (rec) {
      rec.mealsServed += e.peopleServed || 0;
      rec.drives += 1;
    }
  }
  for (const f of foodListings) {
    if (!f.isVerified) continue;
    const rec = ensureCity(f.location.city || f.location.address.split(',').pop() || '');
    if (rec) {
      rec.mealsServed += f.quantity || 0;
    }
  }
  for (const v of volunteers) {
    const rec = ensureCity(v.city);
    if (rec && (v.isActive || v.status === 'Active')) {
      rec.volunteers += 1;
    }
  }

  const cityImpact = Array.from(cityMap.values()).sort(
    (a, b) => b.mealsServed - a.mealsServed || b.donors - a.donors
  );

  return {
    totalDonations,
    totalExpenses,
    balance: totalDonations - totalExpenses,
    mealsServed: mealsFromExpenses + mealsFromSurplus,
    donorCount: donations.length,
    citiesCovered: Math.max(cityImpact.length, 1),
    activeFoodListings: foodListings.filter((f) => f.isVerified && f.status === 'Available').length,
    pendingFoodListings: foodListings.filter((f) => !f.isVerified).length,
    activeVolunteers: volunteers.filter((v) => v.isActive || v.status === 'Active').length,
    totalVolunteers: volunteers.length,
    storageMode,
    cityImpact,
    recentExpenses: expenses.slice(0, 6),
  };
}
