const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

const API = 'http://localhost:4000';

async function login(email, password) {
  const res = await fetch(API + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  return res.json();
}

async function run(appId) {
  const resp = await login('osto@example.com', 'ostopass');
  if (!resp.token) return console.error('login failed', resp);
  const token = resp.token;
  const res = await fetch(`${API}/applications/${appId}/verifications`, { headers: { Authorization: 'Bearer ' + token } });
  const body = await res.json();
  console.log('verifications:', body);
}

if (require.main === module) {
  const appId = process.argv[2];
  if (!appId) return console.error('Usage: node scripts/get_verifications.js <applicationId>');
  run(appId).catch(err => console.error(err));
}
