const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

const Signature = require('../models/signature');
const Application = require('../models/application');
const Document = require('../models/document');
const auth = require('../middleware/auth');

const router = express.Router();

// Storage configuration for signatures
const SIGNATURE_DIR = process.env.SIGNATURE_DIR || path.join(process.cwd(), 'signatures');
if (!fs.existsSync(SIGNATURE_DIR)) fs.mkdirSync(SIGNATURE_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, SIGNATURE_DIR);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `signature-${unique}-${file.originalname.replace(/[^a-zA-Z0-9.\-]/g, '_')}`);
  }
});

const upload = multer({ 
  storage, 
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PNG, JPEG, and PDF files are allowed for signatures'));
    }
  }
});

// Upload admin signature
router.post('/upload', auth, upload.single('signature'), async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Only admins can upload signatures' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No signature file uploaded' });
    }

    // Deactivate existing signatures for this admin
    await Signature.updateMany(
      { adminId: req.user._id, isActive: true },
      { isActive: false, updatedAt: new Date() }
    );

    // Create new signature record
    const signatureType = req.file.mimetype.startsWith('image/') ? 'image' : 'pdf';
    const signature = new Signature({
      adminId: req.user._id,
      signatureType,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      storagePath: path.relative(process.cwd(), req.file.path),
      isActive: true
    });

    await signature.save();

    res.json({ 
      ok: true, 
      signature: {
        id: signature._id,
        type: signature.signatureType,
        originalName: signature.originalName,
        createdAt: signature.createdAt
      }
    });
  } catch (e) {
    console.error('Signature upload error:', e);
    res.status(500).json({ error: 'Failed to upload signature' });
  }
});

// Get admin's current signature
router.get('/current', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Only admins can view signatures' });
    }

    const signature = await Signature.findOne({ 
      adminId: req.user._id, 
      isActive: true 
    }).select('-storagePath');

    res.json({ ok: true, signature });
  } catch (e) {
    console.error('Get signature error:', e);
    res.status(500).json({ error: 'Failed to get signature' });
  }
});

// Sign a document (apply signature to student's university letter)
router.post('/sign/:applicationId', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Only admins can sign documents' });
    }

    const { signaturePosition = { x: 400, y: 100 }, comment } = req.body;
    
    const application = await Application.findById(req.params.applicationId)
      .populate('studentId', 'name email')
      .populate('universityId', 'name');
    
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    // Get admin's active signature
    const signature = await Signature.findOne({ 
      adminId: req.user._id, 
      isActive: true 
    });

    if (!signature) {
      return res.status(400).json({ error: 'No active signature found. Please upload a signature first.' });
    }

    // Find the university letter document
    const universityLetter = await Document.findOne({ 
      applicationId: application._id,
      // Assuming university letters have a specific naming pattern or type
      $or: [
        { filename: /university.*letter/i },
        { filename: /letter.*university/i },
        { filename: /recommendation/i }
      ]
    });

    let signedDocPath;

    if (universityLetter) {
      // If a letter exists, sign it
      signedDocPath = await createSignedDocument(
        universityLetter, 
        signature, 
        signaturePosition, 
        {
          adminName: req.user.name,
          signedAt: new Date(),
          applicationId: application._id,
          studentName: application.studentId.name,
          universityName: application.universityId.name,
          comment
        }
      );
    } else {
      // If no letter exists, generate a new one
      signedDocPath = await generateApprovalLetter(
        application,
        signature,
        req.user,
        comment
      );
    }


    // Create new document record for signed version
    const signedDoc = new Document({
      applicationId: application._id,
      uploaderId: req.user._id,
      filename: universityLetter ? `signed_${universityLetter.filename}` : `Approval-Letter-${application._id}.pdf`,
      mimeType: 'application/pdf',
      size: fs.statSync(signedDocPath).size,
      storagePath: path.relative(process.cwd(), signedDocPath),
      documentType: 'signed_university_letter',
      metadata: {
        originalDocumentId: universityLetter ? universityLetter._id : null,
        signatureId: signature._id,
        signedBy: req.user._id,
        signedAt: new Date(),
        signaturePosition,
        comment
      }
    });

    await signedDoc.save();

    // Update application status
    application.status = 'approved';
    application.reviewedAt = new Date();
    application.decisionBy = req.user._id;
    if (comment) {
      application.comments.push({
        by: req.user._id,
        text: comment,
        at: new Date()
      });
    }
    await application.save();

    // Notify student
    try {
      const { createNotification } = require('../utils/notify');
      await createNotification(application.studentId._id || application.studentId, {
        type: 'application_approved',
        title: 'Application Digitally Signed & Approved',
        message: 'Your university letter has been digitally signed and approved by the admin.',
        related: { applicationId: application._id },
        action: { label: 'Download Signed Letter', url: `/applications/${application._id}/signed-letter` }
      });
    } catch (e) { 
      console.error('Notify error', e); 
    }

    res.json({ 
      ok: true, 
      signedDocument: {
        id: signedDoc._id,
        filename: signedDoc.filename,
        signedAt: signedDoc.metadata.signedAt
      },
      application: {
        id: application._id,
        status: application.status,
        reviewedAt: application.reviewedAt
      }
    });

  } catch (e) {
    console.error('Document signing error:', e);
    res.status(500).json({ error: 'Failed to sign document' });
  }
});

// Download signed document
router.get('/signed/:documentId', auth, async (req, res) => {
  try {
    const signedDoc = await Document.findById(req.params.documentId)
      .populate('applicationId');
    
    if (!signedDoc || signedDoc.documentType !== 'signed_university_letter') {
      return res.status(404).json({ error: 'Signed document not found' });
    }

    const application = signedDoc.applicationId;
    
    // Permission check
    if (req.user.role === 'student' && !application.studentId.equals(req.user._id)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    if (req.user.role === 'university' && req.user.universityId && !application.universityId.equals(req.user.universityId)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    if (!['admin', 'osto', 'student', 'university'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const filePath = path.join(process.cwd(), signedDoc.storagePath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Signed document file not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${signedDoc.filename}"`);
    
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);

  } catch (e) {
    console.error('Download signed document error:', e);
    res.status(500).json({ error: 'Failed to download signed document' });
  }
});

// Helper function to create signed document
async function createSignedDocument(originalDoc, signature, position, metadata) {
  const originalPath = path.join(process.cwd(), originalDoc.storagePath);
  const signaturePath = path.join(process.cwd(), signature.storagePath);
  
  const outputPath = path.join(
    SIGNATURE_DIR, 
    `signed_${Date.now()}_${originalDoc.filename.replace(/\.[^/.]+$/, "")}.pdf`
  );

  if (signature.signatureType === 'image') {
    // For image signatures, overlay on the original document
    await overlayImageSignature(originalPath, signaturePath, outputPath, position, metadata);
  } else {
    // For PDF signatures, merge the documents
    await mergePDFSignature(originalPath, signaturePath, outputPath, position, metadata);
  }

  return outputPath;
}

async function overlayImageSignature(originalPath, signaturePath, outputPath, position, metadata) {
  const originalDocBytes = fs.readFileSync(originalPath);
  const signatureBytes = fs.readFileSync(signaturePath);

  let pdfDoc;
  const fileExt = path.extname(originalPath).toLowerCase();

  if (fileExt === '.pdf') {
    pdfDoc = await PDFDocument.load(originalDocBytes);
  } else if (['.png', '.jpg', '.jpeg'].includes(fileExt)) {
    pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    const image = fileExt === '.png' 
      ? await pdfDoc.embedPng(originalDocBytes) 
      : await pdfDoc.embedJpg(originalDocBytes);
    const { width, height } = image.scale(1);
    page.setSize(width, height);
    page.drawImage(image, { x: 0, y: 0, width, height });
  } else {
    throw new Error('Unsupported document type for signing.');
  }

  const signatureImage = await pdfDoc.embedPng(signatureBytes);
  const pages = pdfDoc.getPages();
  const firstPage = pages[0];

  const { width, height } = signatureImage.scale(0.25); // Scale signature

  firstPage.drawImage(signatureImage, {
    x: position.x || firstPage.getWidth() - width - 50,
    y: position.y || 100,
    width,
    height,
  });

  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  firstPage.drawText(`Digitally Signed: ${metadata.adminName}`, {
    x: position.x || firstPage.getWidth() - width - 50,
    y: (position.y || 100) - 15,
    font: helveticaFont,
    size: 10,
    color: rgb(0.1, 0.1, 0.1),
  });
  firstPage.drawText(`Date: ${metadata.signedAt.toISOString().split('T')[0]}`, {
    x: position.x || firstPage.getWidth() - width - 50,
    y: (position.y || 100) - 30,
    font: helveticaFont,
    size: 10,
    color: rgb(0.1, 0.1, 0.1),
  });

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(outputPath, pdfBytes);
  return outputPath;
}

async function mergePDFSignature(originalPath, signaturePath, outputPath, position, metadata) {
  // This function can be expanded to merge a signature from a PDF file.
  // For now, we will treat the PDF signature as an image overlay for simplicity.
  // This assumes the signature PDF contains the signature on its first page.
  const originalDocBytes = fs.readFileSync(originalPath);
  const signatureDocBytes = fs.readFileSync(signaturePath);

  const pdfDoc = await PDFDocument.load(originalDocBytes);
  const signaturePdf = await PDFDocument.load(signatureDocBytes);
  const [signaturePage] = await pdfDoc.copyPages(signaturePdf, [0]);

  const pages = pdfDoc.getPages();
  const firstPage = pages[0];
  
  // Embed the signature page as an object
  const embeddedPage = await pdfDoc.embedPage(signaturePage);

  // Draw the signature page onto the first page of the original document
  firstPage.drawPage(embeddedPage, {
      x: position.x || firstPage.getWidth() - 200,
      y: position.y || 100,
      xScale: 0.25,
      yScale: 0.25,
  });

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(outputPath, pdfBytes);
  return outputPath;
}

async function generateApprovalLetter(application, signature, admin, comment) {
  const outputPath = path.join(
    SIGNATURE_DIR, 
    `generated_approval_${Date.now()}_${application._id}.pdf`
  );
  const signaturePath = path.join(process.cwd(), signature.storagePath);

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage();
  const { width, height } = page.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Header with Seal
  try {
    // IMPORTANT: Place your official 'osto_seal.png' in the 'backend/assets/' directory
    const sealPath = path.join(process.cwd(), 'assets', 'osto_seal.png');
    if (fs.existsSync(sealPath)) {
      const sealBytes = fs.readFileSync(sealPath);
      const sealImage = await pdfDoc.embedPng(sealBytes);
      const sealDims = sealImage.scale(0.15); // Adjust scale as needed
      page.drawImage(sealImage, {
        x: 50,
        y: height - sealDims.height - 30,
        width: sealDims.width,
        height: sealDims.height,
      });
    }
  } catch (e) {
    console.error('Could not embed OSTO seal:', e);
  }

  page.drawText('Oromia Science & Technology Office', { x: 120, y: height - 50, font: boldFont, size: 18 });
  page.drawText('Official Approval Letter', { x: 120, y: height - 70, font, size: 12 });
  page.drawLine({ start: { x: 50, y: height - 90 }, end: { x: width - 50, y: height - 90 }, thickness: 1 });



  // Body
  const details = [
    `To: ${application.studentId.name}`,
    `University: ${application.universityId.name}`,
    `Application: ${application.title || 'Internship Application'}`,
    `Status: APPROVED`,
    `Date Issued: ${new Date().toLocaleDateString()}`
  ];

  let yPos = height - 130;
  for (const line of details) {
    page.drawText(line, { x: 50, y: yPos, font, size: 12 });
    yPos -= 20;
  }

  page.drawText('This letter confirms that the application has been reviewed and approved.', { x: 50, y: yPos - 20, font, size: 12 });
  if (comment) {
      page.drawText(`Admin Comment: ${comment}`, { x: 50, y: yPos - 40, font, size: 12 });
  }

  // Signature
  const signatureBytes = fs.readFileSync(signaturePath);
  const signatureImage = await pdfDoc.embedPng(signatureBytes);
  const sigDims = signatureImage.scale(0.35);
  page.drawImage(signatureImage, {
    x: width - sigDims.width - 50,
    y: 100,
    width: sigDims.width,
    height: sigDims.height,
  });

  page.drawText(`Signed by: ${admin.name}`, {
      x: width - sigDims.width - 50,
      y: 85,
      font: boldFont,
      size: 10
  });

  // Footer
  page.drawLine({ start: { x: 50, y: 50 }, end: { x: width - 50, y: 50 }, thickness: 0.5 });
  page.drawText('This is an electronically generated and signed document.', { x: 50, y: 35, font, size: 8, color: rgb(0.5, 0.5, 0.5) });

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(outputPath, pdfBytes);
  return outputPath;
}

module.exports = router;
