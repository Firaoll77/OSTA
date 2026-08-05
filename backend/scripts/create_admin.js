require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/user');

async function main() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/osto_internships';
  await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to', mongoUri);

  const email = 'oromiasciencetechnology@gmail.com';
  const plainPassword = 'qwer1234';
  const role = 'admin';

  const existing = await User.findOne({ email });
  const passwordHash = await bcrypt.hash(plainPassword, 12);

  if (existing) {
    existing.passwordHash = passwordHash;
    existing.role = role;
    existing.name = existing.name || 'OSTO Admin';
    await existing.save();
    console.log('Updated existing admin user:', { id: existing._id.toString(), email, role });
  } else {
    const admin = new User({ name: 'OSTO Admin', email, passwordHash, role });
    await admin.save();
    console.log('Created admin user:', { id: admin._id.toString(), email, role });
  }

  await mongoose.disconnect();
  console.log('Disconnected.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
