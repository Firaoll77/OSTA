require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const dns = require('dns');

const authRoutes = require('./routes/auth');
const appRoutes = require('./routes/applications');
let verifyRoutes;
try { verifyRoutes = require('./routes/verify'); } catch (e) { verifyRoutes = null; }
let adminRoutes;
try { adminRoutes = require('./routes/admin'); } catch (e) { adminRoutes = null; }
let fieldRoutes;
try { fieldRoutes = require('./routes/fields'); } catch (e) { fieldRoutes = null; }
let settingsRoutes;
try { settingsRoutes = require('./routes/settings'); } catch (e) { settingsRoutes = null; }
let announcementRoutes;
try { announcementRoutes = require('./routes/announcements'); } catch (e) { announcementRoutes = null; }
let messageRoutes;
try { messageRoutes = require('./routes/messages'); } catch (e) { messageRoutes = null; }
let notificationRoutes;
try { notificationRoutes = require('./routes/notifications'); } catch (e) { notificationRoutes = null; }
let internalRoutes;
try { internalRoutes = require('./routes/internal'); } catch (e) { internalRoutes = null; }
let contactRoutes;
try { contactRoutes = require('./routes/contact'); } catch (e) { contactRoutes = null; }
let signatureRoutes;
try { signatureRoutes = require('./routes/signatures'); } catch (e) { signatureRoutes = null; }
let universityRoutes;
try { universityRoutes = require('./routes/universities'); } catch (e) { universityRoutes = null; }
let studentRoutes;
try { studentRoutes = require('./routes/students'); } catch (e) { studentRoutes = null; }

const app = express();
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());

// static uploads
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
app.use('/uploads', express.static(UPLOAD_DIR));

app.use('/auth', authRoutes);
app.use('/applications', appRoutes);
if (internalRoutes && process.env.NODE_ENV !== 'production') {
  app.use('/internal', internalRoutes);
}
if (verifyRoutes) app.use('/verify', verifyRoutes);
if (notificationRoutes) app.use('/notifications', notificationRoutes);
if (adminRoutes) app.use('/admin', adminRoutes);
if (fieldRoutes) app.use('/fields', fieldRoutes);
if (settingsRoutes) app.use('/settings', settingsRoutes);
if (contactRoutes) app.use('/contact', contactRoutes);
if (signatureRoutes) app.use('/signatures', signatureRoutes);
if (universityRoutes) app.use('/universities', universityRoutes);
if (studentRoutes) app.use('/students', studentRoutes);
if (announcementRoutes) app.use('/announcements', announcementRoutes);

const PORT = process.env.PORT || 4000;

async function start() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/osta_internships';
  try {
    await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
  } catch (err) {
    if (err?.syscall === 'querySrv' && ['ECONNREFUSED', 'ETIMEOUT', 'ESERVFAIL', 'ENOTFOUND'].includes(err?.code)) {
      console.warn(`System DNS failed SRV lookup (${err.code}); retrying with fallback DNS (8.8.8.8, 1.1.1.1)...`);
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
    } else {
      throw err;
    }
  }
  console.log('Connected to MongoDB:', mongoUri);
  app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
}

if (require.main === module) {
  start().catch(err => {
    console.error('Failed to start server', err);
    process.exit(1);
  });
} else {
  module.exports = app; // for testing
}
