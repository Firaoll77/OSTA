const fetch = require('node-fetch');
const fs = require('fs');

const API = 'http://localhost:4000';

async function run() {
  // login as admin
  const login = await fetch(API + '/auth/login', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email: 'admin@example.com', password: 'adminpass' }) });
  const data = await login.json();
  if (!data.token) return console.error('Login failed', data);
  console.log('Logged in, token length', data.token.length);

  // list applications
  const list = await fetch(API + '/applications', { headers: { Authorization: 'Bearer ' + data.token } });
  console.log('Applications status:', list.status);
  const apps = await list.json();
  console.log(apps);
}

run().catch(err => console.error(err));
