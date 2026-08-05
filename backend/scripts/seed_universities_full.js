require('dotenv').config();
const mongoose = require('mongoose');
const University = require('../src/models/university');

const NAMES = [
  'Adama University',
  'Addis Ababa University',
  'Addis Ababa Science and Technology University',
  'Adigrat University',
  'Aksum University',
  'Ambo University College',
  'Arba Minch University',
  'Asosa University',
  'Bahir Dar University',
  'Bule Hora University',
  'Debre Birhan University',
  'Debre Markos University',
  'Debre Tabor University',
  'Dilla University',
  'Dire Dawa University',
  'Gonder University',
  'Haramaya University',
  'Hawassa (Debub) University',
  'Jijiga University',
  'Jimma University',
  'Mada Walabu University',
  'Metu University',
  'Mizan Tepi University',
  'Semera University',
  'Wachamo University',
  'Welkite University',
  'Wolaita Sodo University',
  'Woldiya University',
  'Wollega University',
  'Wollo University'
];

async function main() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/osto_internships';
  await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to', mongoUri);

  let created = 0, updated = 0;
  for (const name of NAMES) {
    const res = await University.updateOne(
      { name },
      { $set: { name, verified: true } },
      { upsert: true }
    );
    if (res.upsertedCount && res.upsertedCount > 0) created++; else if (res.modifiedCount && res.modifiedCount > 0) updated++;
  }

  const total = await University.countDocuments({});
  console.log(`Seeded universities. Created: ${created}, Updated: ${updated}, Total in DB: ${total}`);

  await mongoose.disconnect();
  console.log('Disconnected.');
}

main().catch(err => { console.error(err); process.exit(1); });
