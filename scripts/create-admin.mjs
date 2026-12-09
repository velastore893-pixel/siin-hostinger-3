import "dotenv/config";
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const rl = createInterface({ input, output });
const email = (await rl.question('Admin email: ')).trim().toLowerCase();
const name = (await rl.question('Admin name: ')).trim();
const password = await rl.question('Admin password (min 12 chars): ');
rl.close();
if (!/^\S+@\S+\.\S+$/.test(email) || !name || password.length < 12) {
  console.error('Invalid email/name or password shorter than 12 characters.'); process.exit(1);
}
const conn = await mysql.createConnection({
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
try {
  const [rows] = await conn.execute('SELECT id FROM admin_users WHERE email = ? LIMIT 1', [email]);
  if (rows.length) throw new Error('An admin with this email already exists.');
  const hash = await bcrypt.hash(password, 12);
  await conn.execute('INSERT INTO admin_users (email, password, name, role, is_active) VALUES (?, ?, ?, ?, ?)', [email, hash, name, 'admin', 1]);
  console.log('Admin account created.');
} finally { await conn.end(); }
