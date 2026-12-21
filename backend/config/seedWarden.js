const User = require('../models/User');

const seedWarden = async () => {
  const email = (process.env.WARDEN_EMAIL || '').trim().toLowerCase();
  const password = process.env.WARDEN_PASSWORD;

  if (!email || !password) {
    console.warn('[Seed] Skipped Warden auto-seed: WARDEN_EMAIL or WARDEN_PASSWORD missing in .env');
    return;
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return;
  }

  await User.create({
    role: 'warden',
    fullName: process.env.WARDEN_NAME || 'Chief Hostel Warden',
    email,
    password,
  });

  console.log(`[Seed] Default Warden account created: ${email}`);
};

module.exports = seedWarden;