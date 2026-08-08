// Full database seeder for the Beauty Salon system.
// Run with: npm run seed
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');

const User = require('./models/User');
const Category = require('./models/Category');
const Location = require('./models/Location');
const ServiceProduct = require('./models/ServiceProduct');

const dayFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const ADMIN = {
  fullName: process.env.SEED_ADMIN_FULL_NAME || 'Beauty Salon Admin',
  email: process.env.SEED_ADMIN_EMAIL || 'admin@nuurbeauty.com',
  username: process.env.SEED_ADMIN_USERNAME || 'admin',
  password: process.env.SEED_ADMIN_PASSWORD || 'nuur2026',
  phone: process.env.SEED_ADMIN_PHONE || '+252 61 000 0000',
  role: 'admin',
};

const CATEGORIES = [
  { name: 'Dmakeup', group: 'beauty' },
  { name: 'Nails', group: 'beauty' },
  { name: 'Tin haajin', group: 'beauty' },
  { name: 'Waji dhaq', group: 'beauty' },
  { name: 'Spa', group: 'beauty' },
  { name: 'Lugo dhaq', group: 'beauty' },
  { name: 'Cilaan saar', group: 'beauty' },
  { name: 'Taajka maherka', group: 'rental' },
  { name: 'Taajka arooska', group: 'rental' },
  { name: 'Dircada arooska', group: 'rental' },
  { name: 'Dharka taajka', group: 'rental' },
  { name: 'Dhar graduate ah', group: 'graduation' },
];

const LOCATIONS = [
  'Main Branch',
  'City Center',
  'In-Home Visit',
  'VIP Bridal Studio',
  'University Pickup Point',
];

const SERVICES = [
  {
    title: 'Bridal Full Makeup',
    somaliName: 'Dmakeup Arooska',
    description: 'Luxury bridal makeup with skin prep, lashes, contouring and long-wear setting for the full wedding day.',
    category: 'Dmakeup',
    location: 'VIP Bridal Studio',
    originalPrice: 200,
    discountPrice: 155,
    discountExpiryDate: dayFromNow(10),
    durationMinutes: 150,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Soft Glam Makeup',
    somaliName: 'Dmakeup Fudud',
    description: 'Elegant soft glam for dinner, photoshoots, Eid visits and simple celebrations.',
    category: 'Dmakeup',
    location: 'Main Branch',
    originalPrice: 65,
    discountPrice: 50,
    discountExpiryDate: dayFromNow(7),
    durationMinutes: 75,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Evening Glam Makeup',
    somaliName: 'Dmakeup Habeen',
    description: 'Full evening glam with bold eyes, flawless base, lashes and professional finishing.',
    category: 'Dmakeup',
    location: 'Main Branch',
    originalPrice: 85,
    durationMinutes: 90,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Engagement Makeup Package',
    somaliName: 'Dmakeup Meher',
    description: 'Polished engagement makeup with soft bridal details and photo-ready finish.',
    category: 'Dmakeup',
    location: 'VIP Bridal Studio',
    originalPrice: 120,
    discountPrice: 95,
    discountExpiryDate: dayFromNow(14),
    durationMinutes: 110,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1457972729786-0411a3b2b626?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Gel Nail Art Set',
    somaliName: 'Nails Gel Qurux',
    description: 'Gel polish, nail shaping and custom art with long-lasting shine.',
    category: 'Nails',
    location: 'Main Branch',
    originalPrice: 40,
    discountPrice: 30,
    discountExpiryDate: dayFromNow(5),
    durationMinutes: 70,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Acrylic Nail Extensions',
    somaliName: 'Nails Acrylic',
    description: 'Full acrylic extension set with shaping, polish and clean finishing.',
    category: 'Nails',
    location: 'City Center',
    originalPrice: 55,
    durationMinutes: 100,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1610992015732-2449b76344bc?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Minimal French Nails',
    somaliName: 'French Nails',
    description: 'Clean French manicure style for classic everyday beauty.',
    category: 'Nails',
    location: 'Main Branch',
    originalPrice: 35,
    durationMinutes: 60,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1610992015762-45dca7fa4118?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Silk Press Hair Styling',
    somaliName: 'Tin Silk Press',
    description: 'Smooth silk press styling with heat protection and glossy finish.',
    category: 'Tin haajin',
    location: 'City Center',
    originalPrice: 55,
    discountPrice: 42,
    discountExpiryDate: dayFromNow(9),
    durationMinutes: 90,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Bridal Hair Updo',
    somaliName: 'Tin Aroos Kor U Qaad',
    description: 'Structured bridal updo styled for veil, crown and long ceremony hold.',
    category: 'Tin haajin',
    location: 'VIP Bridal Studio',
    originalPrice: 95,
    discountPrice: 75,
    discountExpiryDate: dayFromNow(12),
    durationMinutes: 100,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1523263685509-57c1d050d19b?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Braids Refresh',
    somaliName: 'Timaha Tidcan',
    description: 'Neat braid refresh, edge styling and scalp oil finish.',
    category: 'Tin haajin',
    location: 'Main Branch',
    originalPrice: 45,
    durationMinutes: 80,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Deep Cleansing Facial',
    somaliName: 'Waji Dhaq Qoto Dheer',
    description: 'Deep facial cleanse with steam, extraction, mask and hydration.',
    category: 'Waji dhaq',
    location: 'Main Branch',
    originalPrice: 60,
    discountPrice: 45,
    discountExpiryDate: dayFromNow(8),
    durationMinutes: 75,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Brightening Facial',
    somaliName: 'Waji Iftiimin',
    description: 'Glow facial for dull skin with brightening mask and relaxing massage.',
    category: 'Waji dhaq',
    location: 'City Center',
    originalPrice: 70,
    durationMinutes: 80,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Hydration Facial',
    somaliName: 'Waji Qoyaan',
    description: 'Hydrating facial for soft, calm and refreshed skin.',
    category: 'Waji dhaq',
    location: 'In-Home Visit',
    originalPrice: 75,
    discountPrice: 58,
    discountExpiryDate: dayFromNow(6),
    durationMinutes: 85,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1596178065887-1198b6148b2b?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Luxury Spa Package',
    somaliName: 'Spa Qurux Badan',
    description: 'Full relaxation package with aromatherapy, massage and calming body care.',
    category: 'Spa',
    location: 'Main Branch',
    originalPrice: 130,
    discountPrice: 99,
    discountExpiryDate: dayFromNow(15),
    durationMinutes: 180,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Hot Stone Massage',
    somaliName: 'Massage Dhagax Kulul',
    description: 'Warm stone body massage for muscle relaxation and deep comfort.',
    category: 'Spa',
    location: 'City Center',
    originalPrice: 90,
    durationMinutes: 90,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1519823551278-64ac92734fb1?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Aromatherapy Body Treatment',
    somaliName: 'Udgoon Jirka',
    description: 'Gentle aromatherapy treatment with oils, body polish and relaxing finish.',
    category: 'Spa',
    location: 'Main Branch',
    originalPrice: 80,
    discountPrice: 62,
    discountExpiryDate: dayFromNow(11),
    durationMinutes: 100,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1515377905703-c4788e51af15?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Classic Manicure & Pedicure',
    somaliName: 'Gacmo Iyo Lugo Dhaq',
    description: 'Classic mani-pedi with trimming, exfoliation, massage and polish.',
    category: 'Lugo dhaq',
    location: 'Main Branch',
    originalPrice: 38,
    durationMinutes: 75,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1519014816548-bf5fe059798b?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Spa Pedicure',
    somaliName: 'Lugo Dhaq Spa',
    description: 'Luxury pedicure with soak, scrub, massage, heel care and gel polish.',
    category: 'Lugo dhaq',
    location: 'City Center',
    originalPrice: 45,
    discountPrice: 34,
    discountExpiryDate: dayFromNow(5),
    durationMinutes: 70,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1600334129128-685c5582fd35?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Bridal Henna Full Hands',
    somaliName: 'Cilaan Aroos Gacmo',
    description: 'Detailed bridal henna for both hands with traditional Somali-inspired designs.',
    category: 'Cilaan saar',
    location: 'In-Home Visit',
    originalPrice: 70,
    discountPrice: 55,
    discountExpiryDate: dayFromNow(13),
    durationMinutes: 150,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1585842378054-ee2e52f94ba2?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Party Henna',
    somaliName: 'Cilaan Xaflad',
    description: 'Fast and beautiful henna for Eid, parties and special visits.',
    category: 'Cilaan saar',
    location: 'Main Branch',
    originalPrice: 35,
    durationMinutes: 60,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1593636721958-c0940c92b909?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Mahr Gold Crown Rental',
    somaliName: 'Taajka Maherka Dahab',
    description: 'Gold engagement crown rental with premium crystal detail.',
    category: 'Taajka maherka',
    location: 'Main Branch',
    originalPrice: 45,
    discountPrice: 35,
    discountExpiryDate: dayFromNow(20),
    durationMinutes: 60,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Mahr Pearl Crown Rental',
    somaliName: 'Taajka Maherka Luul',
    description: 'Pearl crown rental for soft and elegant engagement looks.',
    category: 'Taajka maherka',
    location: 'VIP Bridal Studio',
    originalPrice: 55,
    durationMinutes: 60,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Royal Bridal Crown Rental',
    somaliName: 'Taajka Arooska Royal',
    description: 'Large royal bridal crown with full sparkle for wedding photography.',
    category: 'Taajka arooska',
    location: 'VIP Bridal Studio',
    originalPrice: 85,
    discountPrice: 65,
    discountExpiryDate: dayFromNow(18),
    durationMinutes: 60,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Crystal Bridal Crown Rental',
    somaliName: 'Taajka Arooska Crystal',
    description: 'Crystal bridal crown rental with matching earrings option.',
    category: 'Taajka arooska',
    location: 'Main Branch',
    originalPrice: 70,
    durationMinutes: 60,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Premium Bridal Dirac',
    somaliName: 'Dirac Aroos Premium',
    description: 'Premium Somali bridal dirac rental with rich fabric and embroidered details.',
    category: 'Dircada arooska',
    location: 'VIP Bridal Studio',
    originalPrice: 160,
    discountPrice: 125,
    discountExpiryDate: dayFromNow(16),
    durationMinutes: 60,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Classic Bridal Dirac',
    somaliName: 'Dirac Aroos Classic',
    description: 'Classic bridal dirac rental for simple and graceful ceremonies.',
    category: 'Dircada arooska',
    location: 'Main Branch',
    originalPrice: 120,
    durationMinutes: 60,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1568252542512-9fe8fe9c87bb?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Luxury Event Dress Rental',
    somaliName: 'Dharka Xaflad Luxury',
    description: 'Elegant event dress rental for weddings, parties and formal nights.',
    category: 'Dharka taajka',
    location: 'City Center',
    originalPrice: 110,
    discountPrice: 82,
    discountExpiryDate: dayFromNow(12),
    durationMinutes: 60,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Modern Reception Dress',
    somaliName: 'Dharka Soo Dhaweyn',
    description: 'Modern reception dress rental with clean silhouette and bright finish.',
    category: 'Dharka taajka',
    location: 'Main Branch',
    originalPrice: 95,
    durationMinutes: 60,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Classic Graduation Gown',
    somaliName: 'Dhar Graduate Classic',
    description: 'Traditional black graduation gown with cap and tassel.',
    category: 'Dhar graduate ah',
    location: 'University Pickup Point',
    originalPrice: 55,
    discountPrice: 40,
    discountExpiryDate: dayFromNow(30),
    durationMinutes: 45,
    isNewArrival: false,
    images: ['https://images.unsplash.com/photo-1627556704302-624286467c65?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Deluxe Graduation Gown',
    somaliName: 'Dhar Graduate Deluxe',
    description: 'Premium satin graduation gown with matching hood, cap and tassel.',
    category: 'Dhar graduate ah',
    location: 'University Pickup Point',
    originalPrice: 75,
    durationMinutes: 45,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?q=80&w=900&auto=format&fit=crop'],
  },
  {
    title: 'Royal Graduation Set',
    somaliName: 'Dhar Graduate Royal',
    description: 'Complete premium graduation set with gown, cap, tassel and photo sash.',
    category: 'Dhar graduate ah',
    location: 'Main Branch',
    originalPrice: 95,
    discountPrice: 72,
    discountExpiryDate: dayFromNow(25),
    durationMinutes: 45,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1564981797816-1043664bf78d?q=80&w=900&auto=format&fit=crop'],
  },
];

const upsertAdmin = async () => {
  let admin = await User.findOne({ username: ADMIN.username });

  if (!admin) {
    admin = new User(ADMIN);
  } else {
    admin.fullName = ADMIN.fullName;
    admin.email = ADMIN.email;
    admin.phone = ADMIN.phone;
    admin.role = 'admin';
    admin.password = ADMIN.password;
  }

  await admin.save();
  return admin;
};

const upsertCategories = async () => {
  for (const category of CATEGORIES) {
    await Category.updateOne(
      { name: category.name },
      { $set: category },
      { upsert: true, runValidators: true }
    );
  }
};

const upsertLocations = async () => {
  for (const name of LOCATIONS) {
    await Location.updateOne(
      { name },
      { $set: { name } },
      { upsert: true, runValidators: true }
    );
  }
};

const upsertServices = async () => {
  for (const service of SERVICES) {
    await ServiceProduct.updateOne(
      { title: service.title },
      { $set: { ...service, isAvailable: true } },
      { upsert: true, runValidators: true }
    );
  }
};

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing from .env');
  }

  await mongoose.connect(process.env.MONGO_URI);

  await upsertCategories();
  await upsertLocations();
  const admin = await upsertAdmin();
  await upsertServices();

  const counts = {
    categories: await Category.countDocuments(),
    locations: await Location.countDocuments(),
    services: await ServiceProduct.countDocuments(),
    admins: await User.countDocuments({ role: 'admin' }),
  };

  console.log('Seed completed successfully.');
  console.log(`Admin ready: username=${admin.username} email=${admin.email}`);
  console.log(`Default admin password source: ${process.env.SEED_ADMIN_PASSWORD ? 'SEED_ADMIN_PASSWORD' : 'built-in default'}`);
  console.log(`Categories: ${counts.categories}`);
  console.log(`Locations: ${counts.locations}`);
  console.log(`Services/products: ${counts.services}`);
  console.log(`Admin users: ${counts.admins}`);

  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error('Seed failed:', error.message);
  try {
    await mongoose.disconnect();
  } catch (_) {
    // Ignore disconnect errors during failure handling.
  }
  process.exit(1);
});
