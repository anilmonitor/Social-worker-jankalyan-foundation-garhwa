import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dns from 'dns';
import mongoose from 'mongoose';

if (process.env.VERCEL !== '1') {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  } catch {
    // Ignore if environment disallows custom DNS servers
  }
}

// Load .env manually so standalone `node scripts/seed.mjs` works directly
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function runSeed() {
  const uri = process.env.MONGODB_URI?.trim();
  const dbName = process.env.MONGODB_DB?.trim() || 'annseva';
  const superEmail = (process.env.ADMIN_EMAIL || 'anilarangi6@gmail.com').trim().toLowerCase();
  const superPassword = process.env.ADMIN_PASSWORD?.trim();

  if (!uri || uri.includes('your_mongodb_uri_here')) {
    throw new Error('MONGODB_URI must be configured in .env before seeding MongoDB.');
  }
  if (!superPassword || superPassword.includes('your_strong_admin_password')) {
    throw new Error('ADMIN_PASSWORD must be configured in .env before seeding MongoDB.');
  }

  console.log(`Connecting to MongoDB (${dbName})...`);
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 8000 });

  const AdminUserSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true, lowercase: true },
    passwordHash: String,
    role: String,
    isActive: Boolean,
    addedBy: String,
    lastNotifiedAt: Date,
    createdAt: { type: Date, default: Date.now },
  });
  const AdminUser =
    mongoose.models.AdminUser || mongoose.model('AdminUser', AdminUserSchema);

  const existing = await AdminUser.findOne({ email: superEmail });
  if (existing) {
    existing.role = 'super_admin';
    existing.isActive = true;
    existing.passwordHash = hashPassword(superPassword);
    await existing.save();
    console.log(`Updated Super Admin in MongoDB: ${superEmail}`);
  } else {
    await AdminUser.create({
      name: 'Super Admin',
      email: superEmail,
      passwordHash: hashPassword(superPassword),
      role: 'super_admin',
      isActive: true,
      addedBy: 'seed-script',
    });
    console.log(`Seeded Super Admin in MongoDB: ${superEmail}`);
  }

  // Seed initial sample records if collections are empty
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;

  const Donation =
    mongoose.models.Donation ||
    mongoose.model(
      'Donation',
      new mongoose.Schema({
        name: String,
        amount: Number,
        city: String,
        message: String,
        paymentMethod: String,
        isAnonymous: Boolean,
        createdAt: Date,
      })
    );
  const Expense =
    mongoose.models.Expense ||
    mongoose.model(
      'Expense',
      new mongoose.Schema({
        amount: Number,
        purpose: String,
        category: String,
        peopleServed: Number,
        location: String,
        proofImage: String,
        date: Date,
        createdAt: Date,
      })
    );
  const FoodListing =
    mongoose.models.FoodListing ||
    mongoose.model(
      'FoodListing',
      new mongoose.Schema({
        donorName: String,
        foodType: String,
        description: String,
        quantity: Number,
        location: { address: String, city: String, lat: Number, lng: Number },
        pickupStartTime: Date,
        pickupEndTime: Date,
        contactNumber: String,
        status: String,
        isVerified: Boolean,
        createdAt: Date,
      })
    );
  const Volunteer =
    mongoose.models.Volunteer ||
    mongoose.model(
      'Volunteer',
      new mongoose.Schema({
        name: String,
        email: String,
        phone: { type: String, unique: true },
        city: String,
        interests: String,
        availability: String,
        isActive: Boolean,
        status: String,
        assignedTasks: Array,
        createdAt: Date,
      })
    );

  const [donCount, expCount, foodCount, volCount] = await Promise.all([
    Donation.countDocuments(),
    Expense.countDocuments(),
    FoodListing.countDocuments(),
    Volunteer.countDocuments(),
  ]);

  if (donCount === 0) {
    await Donation.insertMany([
      {
        name: 'Aarav Sharma',
        amount: 25000,
        city: 'Garhwa',
        paymentMethod: 'UPI',
        message: 'For Food for Hunger drives near Ranka More, Garhwa.',
        isAnonymous: false,
        createdAt: new Date(now - 10 * day),
      },
      {
        name: 'Rohan & Meera Kapoor',
        amount: 32000,
        city: 'Delhi',
        paymentMethod: 'NetBanking',
        message: 'Anniversary contribution for 1,600 warm meals.',
        isAnonymous: false,
        createdAt: new Date(now - 7 * day),
      },
      {
        name: 'Priya Deshmukh',
        amount: 18500,
        city: 'Mumbai',
        paymentMethod: 'Card',
        message: 'Happy to support AnnSeva weekend meal drives!',
        isAnonymous: false,
        createdAt: new Date(now - 5 * day),
      },
      {
        name: 'Vikramaditya Rao',
        amount: 15000,
        city: 'Hyderabad',
        paymentMethod: 'UPI',
        message: 'For hospital waiting-area dinner distribution.',
        isAnonymous: false,
        createdAt: new Date(now - 3 * day),
      },
      {
        name: 'Kavita Nair',
        amount: 12000,
        city: 'Bengaluru',
        paymentMethod: 'UPI',
        message: 'Keep spreading warmth across cities.',
        isAnonymous: false,
        createdAt: new Date(now - 2 * day),
      },
    ]);
    console.log('Seeded initial donations.');
  }

  if (expCount === 0) {
    await Expense.insertMany([
      {
        amount: 13000,
        purpose: 'Evening Khichdi & Meal Seva — Ranka More, Garhwa',
        category: 'Meals',
        peopleServed: 650,
        location: 'Ranka More, Garhwa',
        proofImage: '/images/proof-garhwa.svg',
        date: new Date(now - 1 * day),
        createdAt: new Date(now - 1 * day),
      },
      {
        amount: 18400,
        purpose: 'Fresh Dal, Rice & Sabzi Meal Drive — LNJP Hospital Gate',
        category: 'Meals',
        peopleServed: 920,
        location: 'New Delhi',
        proofImage: '/images/proof-delhi.svg',
        date: new Date(now - 6 * day),
        createdAt: new Date(now - 6 * day),
      },
      {
        amount: 14600,
        purpose: 'Evening Community Thali Distribution — Dadar Station West',
        category: 'Community Kitchen',
        peopleServed: 730,
        location: 'Mumbai',
        proofImage: '/images/proof-mumbai.svg',
        date: new Date(now - 4 * day),
        createdAt: new Date(now - 4 * day),
      },
    ]);
    console.log('Seeded initial expenses.');
  }

  if (foodCount === 0) {
    await FoodListing.insertMany([
      {
        donorName: 'Jankalyan Community Kitchen — Ranka More',
        foodType: 'Veg',
        description:
          'Freshly cooked Chawal, Dal Tadka, Sabzi & Roti packets ready for Garhwa distribution',
        quantity: 95,
        location: {
          address: 'Near Ranka More Chowk, Garhwa, Jharkhand',
          city: 'Garhwa',
          lat: 24.1604,
          lng: 83.8058,
        },
        pickupStartTime: new Date(now + 30 * 60 * 1000),
        pickupEndTime: new Date(now + 5 * hour),
        contactNumber: '+91 98351 40219',
        status: 'Available',
        isVerified: true,
        createdAt: new Date(now - 1 * hour),
      },
      {
        donorName: 'Annapurna Caterers & Banquet',
        foodType: 'Veg',
        description:
          'Freshly cooked Jeera Rice, Dal Tadka, Mix Veg & 120 Rotis (hygienically packed)',
        quantity: 85,
        location: {
          address: 'Shop 14, Linking Road, Bandra West, Mumbai',
          city: 'Mumbai',
          lat: 19.0607,
          lng: 72.8362,
        },
        pickupStartTime: new Date(now + 1 * hour),
        pickupEndTime: new Date(now + 5 * hour),
        contactNumber: '+91 98204 51230',
        status: 'Available',
        isVerified: true,
        createdAt: new Date(now - 2 * hour),
      },
    ]);
    console.log('Seeded initial food listings.');
  }

  if (volCount === 0) {
    await Volunteer.insertMany([
      {
        name: 'Siddharth Verma',
        email: 'siddharth.v@example.in',
        phone: '+91 98104 22319',
        city: 'Garhwa',
        interests: 'distribution',
        availability: 'Weekends & Evenings',
        isActive: true,
        status: 'Active',
        assignedTasks: [],
        createdAt: new Date(now - 12 * day),
      },
      {
        name: 'Ananya Kulkarni',
        email: 'ananya.k@example.in',
        phone: '+91 98220 91450',
        city: 'Mumbai',
        interests: 'verification',
        availability: 'Daily 6 PM - 9 PM',
        isActive: true,
        status: 'Active',
        assignedTasks: [],
        createdAt: new Date(now - 9 * day),
      },
    ]);
    console.log('Seeded initial volunteers.');
  }

  console.log('MongoDB Atlas seed complete!');
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
