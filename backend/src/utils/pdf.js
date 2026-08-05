const PDFDocument = require('pdfkit');
const crypto = require('crypto');
const streamBuffers = require('stream-buffers');
const path = require('path');
const fs = require('fs');

async function generateApprovalLetter(application = {}, student = {}, university = {}) {
  // Inputs (with safe defaults)
  const refNo = application.refNo || 'UIL-TT/JIT/31/17';
  const refDate = application.refDate || '21/01/2025';
  const startMonth = application.startMonth || 'July 2025';
  const endMonth = application.endMonth || 'August 2025';
  const uniName = university.name || 'Jimma University';
  const studentName = student.name || 'Bikila Belay';
  const studentPhone = student.phone || '_______________';
  const studentEmail = student.email || '_______________';

  // Format date (or accept from application)
  const issuedDate = application.issueDate || new Date();
  const formattedDate =
    typeof issuedDate === 'string'
      ? issuedDate
      : new Date(issuedDate).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // Create doc
  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  const writable = new streamBuffers.WritableStreamBuffer({ initialSize: 100 * 1024, incrementAmount: 10 * 1024 });
  doc.pipe(writable);

  // Dimensions
  const M = doc.page.margins.left; // 40
  const PAGE_W = doc.page.width;
  const CONTENT_W = PAGE_W - M * 2;
  let y = 30;

  // Fonts (embed Ethiopic-capable font for Amharic text)
  const fontsDir = path.join(__dirname, '../../assets/fonts');
  const ethiopicFontPath = path.join(fontsDir, 'NotoSansEthiopic-Regular.ttf');
  const hasEthiopicFont = fs.existsSync(ethiopicFontPath);
  if (hasEthiopicFont) {
    doc.registerFont('ethiopic', ethiopicFontPath);
  }

  // Helper to center text
  function centerText(text, size = 10, font = 'Helvetica', dy = 14) {
    doc.font(font).fontSize(size).text(text, M, y, { width: CONTENT_W, align: 'center' });
    y += dy;
  }

  // Header logos
  try {
    const leftLogoPath = path.join(__dirname, '../../assets/left-logo.png');
    const rightLogoPath = path.join(__dirname, '../../assets/right-logo.png');
    const LOGO_W = 68;
    const LOGO_H = 68;

    if (fs.existsSync(leftLogoPath)) {
      doc.image(leftLogoPath, M, y, { width: LOGO_W, height: LOGO_H });
    } else {
      doc.circle(M + LOGO_W / 2, y + LOGO_H / 2, LOGO_W / 2).stroke();
      doc.fontSize(8).text('Left Logo', M + 10, y + LOGO_H / 2 - 5);
    }

    if (fs.existsSync(rightLogoPath)) {
      doc.image(rightLogoPath, PAGE_W - M - LOGO_W, y, { width: LOGO_W, height: LOGO_H });
    } else {
      const cx = PAGE_W - M - LOGO_W / 2;
      doc.circle(cx, y + LOGO_H / 2, LOGO_W / 2).stroke();
      doc.fontSize(8).text('Right Logo', PAGE_W - M - LOGO_W + 5, y + LOGO_H / 2 - 5);
    }
  } catch {
    // Ignore logo errors; placeholders above already drawn if needed
  }

  // Header block (centered between logos)
  y += 5; // slight top offset relative to logos
  centerText('Bulchiinsa Mootummaa Naannoo Oromiyaa', 11, 'Helvetica', 14);
  centerText('Abbaa Taayitaa Saayinsii fi Teknooloojii Oromiyaa', 10, 'Helvetica', 13);
  // Skip Amharic text if no Ethiopic font available
  if (hasEthiopicFont) {
    centerText('በኦሮሚያ ብሔራዊ ክልላዊ መንግስት የኦሮሚያ ሳይንስና ቴክኖሎጂ ባለስልጣን', 10, 'ethiopic', 13);
  }
  centerText('The National Regional Government of Oromia', 10, 'Helvetica', 13);
  centerText('Oromia Science & Technology Authority', 11, 'Helvetica', 18);

  // Date (right-aligned under header with padding from right logo)
  doc.font('Helvetica').fontSize(9).text(`date ${formattedDate}`, PAGE_W - M - 180, y, { width: 140, align: 'left' });
  y += 18;

  // University name + office (centered)
  doc.font('Helvetica').fontSize(11).text(uniName, M, y, { width: CONTENT_W, align: 'center' });
  y += 14;
  doc.font('Helvetica').fontSize(9).text('University – Industry Linkages office', M, y, { width: CONTENT_W, align: 'center' });
  y += 14;

  // Title
  doc.font('Helvetica').fontSize(12).text('Internship Agreement', M, y, { width: CONTENT_W, align: 'center', underline: true });
  y += 16;

  // Body text
  doc.font('Helvetica').fontSize(9);
  const bodyLines = [
    'This Internship Agreement form should be used by student, with help of department Internship',
    'advisor and prospective host organization (industry/company/Institution), for agreement to place the student',
    `for Internship according to written letter Ref No: ${refNo} on Date: ${refDate}.`,
    'The finalized agreement should be sent by the student to the student department Internship advisor',
    'copying to hosting organization.'
  ];
  bodyLines.forEach((line, i) => {
    const dy = i === 2 ? 10 : 3;
    doc.text(line, M, y, { width: CONTENT_W });
    y = doc.y + dy;
  });

  // 1) Student
  doc.text(`1) Name of student:  1. ${studentName}`, M, y);
  y = doc.y + 10;

  // 2) Contact
  doc.text(`2) Address; phone: ${studentPhone}    email ${studentEmail}`, M, y);
  y = doc.y + 10;

  // 3) Host organization (fixed per your form)
  doc.text('3) Name and address of the hosting organization: Oromia Science and Technology Authority', M, y, { width: CONTENT_W });
  y = doc.y + 6;
  doc.text('   phone 0118237338     fax ________     email __________', M, y);
  y = doc.y + 10;

  // 4) Supervisor
  const supervisorName = application.supervisor || 'Tesfaye Firdissa';
  const supervisorEmail = application.supervisorEmail || 'tesfayefirdissa804@gmail.com';
  doc.text(`4) Name and contact details of the supervisor: ${supervisorName}`, M, y);
  y = doc.y + 6;
  doc.text(`   phone ____________     email: ${supervisorEmail}`, M, y);
  y = doc.y + 10;

  // 5) Duration
  doc.text('5) Proposed date and duration of internship (calculate total number of working days)', M, y, { width: CONTENT_W });
  y = doc.y + 8;
  doc.text(`   ${startMonth}  _____  ${endMonth}`, M, y);
  y = doc.y + 10;

  // 6) Payment
  doc.text('6) Is the internship paid (salary/expenses) and if so at what rate?  No', M, y);
  y = doc.y + 10;

  // 7) Decision with checkboxes
  doc.text('7) To host organization: show your decision by a tick (✓) and official stamp.', M, y);
  y = doc.y + 14;

  // a. Accept / Reject (with checkboxes)
  const acceptX = M + 35;
  const rejectX = M + 310;
  const rowY = y;

  doc.text('a.  Accept', acceptX + 40, rowY);
  doc.rect(acceptX, rowY - 2, 18, 12).stroke();
  doc.fontSize(10).text('✓', acceptX + 4, rowY - 1);

  doc.fontSize(9);
  doc.text('Reject', rejectX + 24, rowY);
  doc.rect(rejectX, rowY - 2, 18, 12).stroke();

  y = rowY + 24;

  // NOTE: Signature/stamp area removed per your request

  // Footer
  const footerY = doc.page.height - doc.page.margins.bottom - 32;
  doc.moveTo(M, footerY - 8).lineTo(PAGE_W - M, footerY - 8).strokeColor('#e5e7eb').stroke().strokeColor('black');
  doc.font('Helvetica').fontSize(7).text(
    'Daayirektoreetii Ijaarsa Dandeettii Saayinsii fi Teeknooloojii Bara 2017',
    M,
    footerY,
    { width: CONTENT_W, align: 'center' }
  );
  doc.text('Bilbila: +251 118 327338', M, footerY + 10, { width: CONTENT_W, align: 'center' });

  // Finalize
  doc.end();
  await new Promise(resolve => writable.on('finish', resolve));
  const buffer = writable.getContents();

  // Hash + signature
  const hash = crypto.createHash('sha256').update(buffer).digest('hex');
  const secret = process.env.PDF_HMAC_SECRET || process.env.JWT_SECRET || 'replace_this_with_a_strong_secret';
  const signature = crypto.createHmac('sha256', secret).update(hash).digest('hex');

  return { buffer, hash, signature, issuedAt: new Date() };
}

module.exports = { generateApprovalLetter };
