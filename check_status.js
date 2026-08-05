const mongoose = require('mongoose');

// Simple script to check application statuses
mongoose.connect('mongodb://localhost:27017/osto_internships')
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Import models
    const Application = mongoose.model('Application', new mongoose.Schema({}, { strict: false }));
    
    // Get all applications
    const apps = await Application.find({}).sort({ createdAt: -1 }).limit(10);
    
    console.log('\n=== Recent Applications ===');
    apps.forEach((app, i) => {
      console.log(`${i + 1}. ID: ${app._id}`);
      console.log(`   Status: ${app.status}`);
      console.log(`   Created: ${app.createdAt}`);
      console.log(`   Student ID: ${app.studentId}`);
      console.log('   ---');
    });
    
    // Check specifically for pending_letter_upload
    const pendingApps = await Application.find({ status: 'pending_letter_upload' });
    console.log(`\n=== Applications with pending_letter_upload status: ${pendingApps.length} ===`);
    pendingApps.forEach((app, i) => {
      console.log(`${i + 1}. ID: ${app._id}, Student: ${app.studentId}`);
    });
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
