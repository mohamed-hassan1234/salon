// One-off script: populates the ServiceProduct collection with the salon's
// starter catalogue (7 beauty services, 4 bridal rentals, 3 graduation gowns).
// Run manually with: node seedServices.js
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const ServiceProduct = require('./models/ServiceProduct');

const FUTURE_2D = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 4 * 3600 * 1000);
const FUTURE_5D = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 12 * 3600 * 1000);

const services = [
  // ── BEAUTY SERVICES ───────────────────────────────────────────────
  {
    title: 'Bridal Full Makeup', somaliName: 'Dmakeup Arooska',
    description: 'Complete luxury bridal makeup for your most magical day. Long-lasting, flawless finish using premium products.',
    category: 'Dmakeup', isNewArrival: false, durationMinutes: 120,
    location: 'Main Branch', originalPrice: 200, discountPrice: 150, discountExpiryDate: FUTURE_2D,
    images: ['https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?q=80&w=700&auto=format&fit=crop'],
  },
  {
    title: 'Nail Art & Design', somaliName: 'Nails Premium',
    description: 'Gel nails, nail art, extensions and more. Designed to absolute perfection by expert nail artists.',
    category: 'Nails', isNewArrival: true, durationMinutes: 60,
    location: 'Main Branch', originalPrice: 35,
    images: ['https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=700&auto=format&fit=crop'],
  },
  {
    title: 'Hair Styling', somaliName: 'Tin Haajin',
    description: 'Expert hair styling, braids, blowouts, and updos for every special occasion.',
    category: 'Tin haajin', isNewArrival: false, durationMinutes: 90,
    location: 'City Center', originalPrice: 50, discountPrice: 35, discountExpiryDate: FUTURE_5D,
    images: ['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=700&auto=format&fit=crop'],
  },
  {
    title: 'Deep Cleansing Facial', somaliName: 'Waji Dhaq',
    description: 'Revitalising facial treatment that cleanses, tones, and hydrates your skin beautifully.',
    category: 'Waji dhaq', isNewArrival: false, durationMinutes: 75,
    location: 'In-Home Visit', originalPrice: 60,
    images: ['https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?q=80&w=700&auto=format&fit=crop'],
  },
  {
    title: 'Luxury Spa Package', somaliName: 'Spa Kooban',
    description: 'Full body relaxation spa with aromatherapy, hot stones, and deep tissue massage.',
    category: 'Spa', isNewArrival: false, durationMinutes: 180,
    location: 'Main Branch', originalPrice: 120, discountPrice: 90, discountExpiryDate: FUTURE_2D,
    images: ['https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=700&auto=format&fit=crop'],
  },
  {
    title: 'Pedicure & Manicure', somaliName: 'Lugo Dhaq',
    description: 'Relaxing pedi-mani combo with exfoliation, massage and premium gel polish.',
    category: 'Lugo dhaq', isNewArrival: true, durationMinutes: 60,
    location: 'City Center', originalPrice: 30,
    images: ['https://images.unsplash.com/photo-1519014816548-bf5fe059798b?q=80&w=700&auto=format&fit=crop'],
  },
  {
    title: 'Bridal Henna', somaliName: 'Cilaan Saar',
    description: 'Intricate traditional Somali henna designs for weddings and special celebrations.',
    category: 'Cilaan saar', isNewArrival: false, durationMinutes: 120,
    location: 'In-Home Visit', originalPrice: 45, discountPrice: 30, discountExpiryDate: FUTURE_5D,
    images: ['https://images.unsplash.com/photo-1585842378054-ee2e52f94ba2?q=80&w=700&auto=format&fit=crop'],
  },

  // ── BRIDAL RENTALS ────────────────────────────────────────────────
  {
    title: 'Mahr Crown Rental', somaliName: 'Taajka Maherka',
    description: 'Elegant Mahr crown for your engagement ceremony. Sparkling crystals and gold finish.',
    category: 'Taajka maherka', isNewArrival: false,
    location: 'Main Branch', originalPrice: 40,
    images: ['https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=700&auto=format&fit=crop'],
  },
  {
    title: 'Bridal Crown Rental', somaliName: 'Taajka Arooska',
    description: 'Stunning bridal crown adorned with pearls and crystals. Perfect for your big day.',
    category: 'Taajka arooska', isNewArrival: false,
    location: 'Main Branch', originalPrice: 60, discountPrice: 45, discountExpiryDate: FUTURE_2D,
    images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=700&auto=format&fit=crop'],
  },
  {
    title: 'Bridal Dirac', somaliName: 'Dircada Arooska',
    description: 'Premium handcrafted Somali bridal dirac in luxurious fabrics and intricate embroidery.',
    category: 'Dircada arooska', isNewArrival: true,
    location: 'City Center', originalPrice: 150,
    images: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=700&auto=format&fit=crop'],
  },
  {
    title: 'Event & Bridal Dress', somaliName: 'Dharka Taajka',
    description: 'Exclusive event dresses and bridal wear for weddings, graduations, and celebrations.',
    category: 'Dharka taajka', isNewArrival: false,
    location: 'Main Branch', originalPrice: 100, discountPrice: 75, discountExpiryDate: FUTURE_5D,
    images: ['https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=700&auto=format&fit=crop'],
  },

  // ── GRADUATION GOWNS ─────────────────────────────────────────────
  {
    title: 'Classic Graduation Gown', somaliName: 'Dhar Graduate — Classic',
    description: 'Traditional black graduation gown with matching cap and tassel. Perfect for graduation ceremonies.',
    category: 'Dhar graduate ah', isNewArrival: false,
    location: 'City Center', originalPrice: 55, discountPrice: 40, discountExpiryDate: FUTURE_2D,
    images: ['https://images.unsplash.com/photo-1627556704302-624286467c65?q=80&w=700&auto=format&fit=crop'],
  },
  {
    title: 'Deluxe Graduation Gown', somaliName: 'Dhar Graduate — Deluxe',
    description: 'Premium satin graduation gown with gold trim, matching hood and full accessories included.',
    category: 'Dhar graduate ah', isNewArrival: true,
    location: 'Main Branch', originalPrice: 75,
    images: ['https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?q=80&w=700&auto=format&fit=crop'],
  },
  {
    title: 'Royal Graduation Set', somaliName: 'Dhar Graduate — Royal',
    description: 'Complete royal graduation set: premium gown, velvet cap, tassel, and professional photo sash.',
    category: 'Dhar graduate ah', isNewArrival: true,
    location: 'Main Branch', originalPrice: 95, discountPrice: 70, discountExpiryDate: FUTURE_5D,
    images: ['https://images.unsplash.com/photo-1564981797816-1043664bf78d?q=80&w=700&auto=format&fit=crop'],
  },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await ServiceProduct.countDocuments();
  if (existing > 0) {
    console.log(`ServiceProduct collection already has ${existing} document(s) — nothing to do.`);
    await mongoose.disconnect();
    return;
  }

  await ServiceProduct.insertMany(services);
  console.log(`Seeded ${services.length} services/rentals into the database.`);
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
