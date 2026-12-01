// Applies db/schema.sql to the database in DATABASE_URL / POSTGRES_URL.
// Usage: DATABASE_URL=... npm run migrate   (the schema is idempotent)
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

(async () => {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error('Set DATABASE_URL (or POSTGRES_URL)');
  const client = new Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
  await client.connect();
  await client.query(fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8'));
  await client.end();
  console.log('Schema applied.');
})().catch((e) => { console.error(e.message); process.exit(1); });
