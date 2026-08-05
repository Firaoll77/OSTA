const mongoose = require('mongoose');
require('dotenv').config();

const University = require('../backend/src/models/university');

const universities = [
  { name: "Adama University", code: "ADU" },
  { name: "Addis Ababa University", code: "AAU" },
  { name: "Addis Ababa Science and Technology University", code: "AASTU" },
  { name: "Adigrat University", code: "AGU" },
  { name: "Aksum University", code: "AKU" },
  { name: "Ambo University College", code: "AUC" },
  { name: "Arba Minch University", code: "AMU" },
  { name: "Asosa University", code: "ASU" },
  { name: "Bahir Dar University", code: "BDU" },
  { name: "Bule Hora University", code: "BHU" },
  { name: "Debre Birhan University", code: "DBU" },
  { name: "Debre Markos University", code: "DMU" },
  { name: "Debre Tabor University", code: "DTU" },
  { name: "Dilla University", code: "DU" },
  { name: "Dire Dawa University", code: "DDU" },
  { name: "Gonder University", code: "GU" },
  { name: "Haramaya University", code: "HU" },
  { name: "Hawassa (Debub) University", code: "HDU" },
  { name: "Jijiga University", code: "JU" },
  { name: "Jimma University", code: "JMU" },
  { name: "Mada Walabu University", code: "MWU" },
  { name: "Metu University", code: "MU" },
  { name: "Mizan Tepi University", code: "MTU" },
  { name: "Semera University", code: "SU" },
  { name: "Wachamo University", code: "WU" },
  { name: "Welkite University", code: "WKU" },
  { name: "Wolaita Sodo University", code: "WSU" },
  { name: "Woldiya University", code: "WDU" },
  { name: "Wollega University", code: "WGU" },
  { name: "Wollo University", code: "WLU" }
];

async function seedUniversities() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ost');
    console.log('Connected to MongoDB');

    // Clear existing universities
    await University.deleteMany({});
    console.log('Cleared existing universities');

    // Insert new universities
    await University.insertMany(universities);
    console.log(`Seeded ${universities.length} universities`);

    // Display the seeded universities
    const seededUniversities = await University.find({}).sort({ code: 1 });
    console.log('\nSeeded Universities:');
    seededUniversities.forEach(uni => {
      console.log(`${uni.code} - ${uni.name}`);
    });

    mongoose.disconnect();
    console.log('\nDatabase seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding universities:', error);
    process.exit(1);
  }
}

seedUniversities();
