const fetch = require('node-fetch');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API = 'http://localhost:4000';

async function login(email, password) {
  const res = await fetch(API + '/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

async function run() {
  try {
    // 1) Student login
    const studentLogin = await login('student@example.com', 'studentpass');
    if (!studentLogin || !studentLogin.token) {
      console.error('Student login failed:', studentLogin);
      return process.exit(1);
    }
    const studentToken = studentLogin.token;
    console.log('Student logged in');

    // 2) Discover a seeded university and create application (student)
    const uniRes = await fetch(API + '/internal/universities');
    const uniBody = await uniRes.json();
    if (!uniRes.ok || !uniBody.universities || !uniBody.universities.length) {
      console.error('Failed to fetch universities', uniRes.status, uniBody);
      return process.exit(1);
    }
    const universityId = uniBody.universities[0]._id;

    const createRes = await fetch(API + '/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + studentToken },
      body: JSON.stringify({
        universityId,
        department: 'Computer Science',
        title: 'Internship Application (automated flow)',
        startDateRequested: '2025-09-01',
        endDateRequested: '2025-11-30',
      }),
    });
    const createBody = await createRes.json();
    if (!createRes.ok) {
      console.error('Create application failed', createRes.status, createBody);
      return process.exit(1);
    }
    const application = createBody.application || createBody;
    const appId = application._id || application.id;
    console.log('Application created:', appId);

    // 3) Upload a document
    const samplePath = path.join(__dirname, 'sample.txt');
    if (!fs.existsSync(samplePath)) {
      console.error('Sample file not found at', samplePath);
      return process.exit(1);
    }

    const form = new FormData();
    form.append('file', fs.createReadStream(samplePath));
    form.append('docType', 'supporting_document');

    const uploadRes = await fetch(`${API}/applications/${appId}/documents`, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + studentToken },
      body: form,
    });
    const uploadBody = await uploadRes.json();
    if (!uploadRes.ok) {
      console.error('Upload failed', uploadRes.status, uploadBody);
      return process.exit(1);
    }
    const doc = uploadBody.document || uploadBody;
    console.log('Uploaded document id:', doc._id || doc.id);

    // 4) Submit application
    const submitRes = await fetch(`${API}/applications/${appId}/submit`, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + studentToken },
    });
    const submitBody = await submitRes.json();
    if (!submitRes.ok) {
      console.error('Submit failed', submitRes.status, submitBody);
      return process.exit(1);
    }
    console.log('Application submitted');

    // 5) Login as OST officer and approve
    const ostoLogin = await login('osto@example.com', 'ostopass');
    if (!ostoLogin || !ostoLogin.token) {
      console.error('OSTO login failed:', ostoLogin);
      return process.exit(1);
    }
    const ostoToken = ostoLogin.token;
    console.log('OST officer logged in');

    const decisionRes = await fetch(`${API}/applications/${appId}/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + ostoToken },
      body: JSON.stringify({ action: 'approve', comment: 'Approved via automated flow' }),
    });
    const decisionBody = await decisionRes.json();
    if (!decisionRes.ok) {
      console.error('Decision failed', decisionRes.status, decisionBody);
      return process.exit(1);
    }
    console.log('Application approved');

    // 6) Student downloads approval letter
    const letterRes = await fetch(`${API}/applications/${appId}/letter`, {
      method: 'GET',
      headers: { Authorization: 'Bearer ' + studentToken },
    });
    if (!letterRes.ok) {
      const body = await letterRes.text();
      console.error('Failed to download letter', letterRes.status, body);
      return process.exit(1);
    }

    const arrayBuffer = await letterRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const outPath = path.join(__dirname, 'downloaded_letter.pdf');
    fs.writeFileSync(outPath, buffer);
    console.log('Downloaded approval letter to', outPath);

    // Print provided headers if any
    const headerHash = letterRes.headers.get('x-pdf-hash');
    const headerSignature = letterRes.headers.get('x-pdf-signature');
    console.log('X-PDF-Hash:', headerHash);
    console.log('X-PDF-Signature:', headerSignature);

    // 7) Verify the downloaded PDF by posting it back to /verify/pdf with provided metadata
    try {
  const vForm = new FormData();
  vForm.append('file', fs.createReadStream(outPath));
  if (headerHash) vForm.append('hash', headerHash);
  if (headerSignature) vForm.append('signature', headerSignature);
  vForm.append('applicationId', appId);

  const verifyRes = await fetch(`${API}/verify/pdf`, { method: 'POST', body: vForm, headers: { Authorization: 'Bearer ' + ostoToken } });
      const verifyBody = await verifyRes.json();
      console.log('Verification result:', verifyBody);
    } catch (err) {
      console.error('Verification request failed', err);
    }

    console.log('Flow completed successfully');
  } catch (err) {
    console.error('Flow error:', err);
    process.exit(1);
  }
}

if (require.main === module) run();
