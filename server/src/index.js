import express from 'express';
import cors from 'cors';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const dataDir = join(__dirname, '..', 'data');
const usersFile = join(dataDir, 'users.json');

function ensureStorage() {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
  if (!existsSync(usersFile)) writeFileSync(usersFile, JSON.stringify([]));
}

function readUsers() {
  ensureStorage();
  try {
    const raw = readFileSync(usersFile, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function writeUsers(users) {
  ensureStorage();
  writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'portfolio-server' });
});

// List users (admin)
app.get('/api/users', (_req, res) => {
  const users = readUsers().map(({ password, ...rest }) => rest);
  res.json(users);
});

// Create registration
app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  const users = readUsers();
  if (users.some(u => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const user = { id: uuidv4(), name, email: String(email).toLowerCase(), password, createdAt: new Date().toISOString() };
  users.push(user);
  writeUsers(users);
  res.status(201).json({ id: user.id, name: user.name, email: user.email, createdAt: user.createdAt });
});

// Delete user by id (admin)
app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const users = readUsers();
  const next = users.filter(u => String(u.id) !== String(id));
  if (next.length === users.length) {
    return res.status(404).json({ error: 'User not found' });
  }
  writeUsers(next);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Serve static frontend (index.html, admin.html, assets) from project root
// Project root is two levels up from src: server/src -> server -> project
const publicDir = join(__dirname, '..', '..');
app.use(express.static(publicDir));



