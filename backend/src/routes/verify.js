const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const auth = require('../middleware/auth');

const router = express.Router();

// Use memory storage - small files only (PDFs)
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

// POST /verify/pdf
// Accepts multipart form: file (PDF), optional fields: signature, hash
// Requires authentication; only allowed roles can verify (configurable via PDF_VERIFY_ROLES)
router.post('/pdf', auth, upload.single('file'), async (req, res) => {
  // role check
  const allowed = (process.env.PDF_VERIFY_ROLES || 'admin,osta,university').split(',').map(s => s.trim());
  if (!req.user || !allowed.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'file required' });

    const providedSignature = req.body.signature;
    const providedHash = req.body.hash;

    const buffer = file.buffer;
    const hash = crypto.createHash('sha256').update(buffer).digest('hex');

    const secret = process.env.PDF_HMAC_SECRET || (process.env.JWT_SECRET || 'replace_this_with_a_strong_secret');
    const expectedSignature = crypto.createHmac('sha256', secret).update(hash).digest('hex');

    const result = {
      ok: true,
      filename: file.originalname,
      computedHash: hash,
      expectedSignature,
      providedHash: providedHash || null,
      providedSignature: providedSignature || null,
      validHash: providedHash ? providedHash === hash : null,
      validSignature: providedSignature ? providedSignature === expectedSignature : null,
    };

    // persist verification if applicationId provided and valid
    const appId = req.body.applicationId;
    if (appId) {
      try {
        const Application = require('../models/application');
        const appRec = await Application.findById(appId);
        if (appRec) {
          appRec.pdfVerifications = appRec.pdfVerifications || [];
          appRec.pdfVerifications.push({
            pdfHash: hash,
            signature: expectedSignature,
            verifier: req.user._id,
            validHash: result.validHash,
            validSignature: result.validSignature
          });
          await appRec.save();
          result.savedToApplication = appId;
        }
      } catch (e) {
        console.error('Failed to persist verification', e);
      }
    }

    res.json(result);
  } catch (err) {
    console.error('Verify error', err);
    res.status(500).json({ error: 'verification_failed' });
  }
});

module.exports = router;
