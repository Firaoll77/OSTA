const mongoose = require('mongoose');

async function checkApplications() {
  try {
    await mongoose.connect('mongodb://localhost:27017/osto_internships');
    
    const Application = require('./backend/src/models/application');
    
    // Get all applications with their status
    const apps = await Application.find({})
      .select('status studentId createdAt reviewedAt approvedAt')
      .populate('studentId', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);
    
    console.log('Recent applications:');
    apps.forEach(app => {
      console.log(`Student: ${app.studentId?.name || 'Unknown'}`);
      console.log(`Status: ${app.status}`);
      console.log(`Created: ${app.createdAt}`);
      console.log(`Reviewed: ${app.reviewedAt || 'Not reviewed'}`);
      console.log(`Approved: ${app.approvedAt || 'Not approved'}`);
      console.log('---');
    });
    
    // Check specifically for pending_letter_upload status
    const pendingLetterApps = await Application.find({ status: 'pending_letter_upload' })
      .populate('studentId', 'name email');
    
    console.log(`\nApplications with pending_letter_upload status: ${pendingLetterApps.length}`);
    pendingLetterApps.forEach(app => {
      console.log(`- ${app.studentId?.name || 'Unknown'} (${app._id})`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
}

checkApplications();
