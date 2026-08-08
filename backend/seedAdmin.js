// One-off script: creates the default admin account.
// Run manually with: node seedAdmin.js
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const User = require('./models/User');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ username: 'admin' });
  if (existing) {
    console.log('Admin user already exists — nothing to do.');
    await mongoose.disconnect();
    return;
  }

  await User.create({
    fullName: 'Nuur Admin',
    email: 'admin@nuurbeauty.com',
    username: 'admin',
    password: 'nuur2026',
    role: 'admin',
  });

  console.log('Admin user created: username=admin password=nuur2026');
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
