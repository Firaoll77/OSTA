const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');
const FormData = require('form-data');

const API = 'http://localhost:4000';
const FILE = path.join(__dirname, 'downloaded_letter.pdf');

async function run() {
  if (!fs.existsSync(FILE)) return console.error('downloaded_letter.pdf not found; run scripts/flow.js first');
  const f = fs.createReadStream(FILE);
  const form = new FormData();
  form.append('file', f, { filename: 'downloaded_letter.pdf' });

  // optionally provide the signature/hash that the server returned when generating the PDF
  // if you want to test both matching and mismatching cases, change these values.
  // We'll try without providing them first.

  const headers = {};
  if (process.env.VERIFY_TOKEN) headers.Authorization = 'Bearer ' + process.env.VERIFY_TOKEN;
  const res = await fetch(API + '/verify/pdf', { method: 'POST', body: form, headers });
  const body = await res.json();
  console.log('Verify response:', body);
}

if (require.main === module) run();
