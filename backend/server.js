// backend/server.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(bodyParser.json()); // atau: app.use(express.json());

const PORT = 5000;
const JWT_SECRET = 'secret_for_dev_only_replace_in_prod';

let users = []; // in-memory users
let items = []; // in-memory items
let userIdSeq = 1;
let itemIdSeq = 1;

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: 'No token' });
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// HEALTH (test)
app.get('/api', (req, res) => {
  res.json({ message: 'API is running' });
});

// REGISTER
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });

  const exists = users.find(u => u.email === email);
  if (exists) return res.status(400).json({ message: 'Email already used' });

  const hash = await bcrypt.hash(password, 8);
  const user = { id: userIdSeq++, name, email, passwordHash: hash };
  users.push(user);
  res.status(201).json({ message: 'Registered', user: { id: user.id, name: user.name, email: user.email } });
});

// LOGIN
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Missing fields' });

  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// CRUD items (protected)
app.get('/api/items', authMiddleware, (req, res) => {
  res.json(items);
});
app.post('/api/items', authMiddleware, (req, res) => {
  const { title, description } = req.body;
  const item = { id: itemIdSeq++, title, description };
  items.push(item);
  res.status(201).json(item);
});
app.put('/api/items/:id', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const item = items.find(i => i.id === id);
  if (!item) return res.status(404).json({ message: 'Not found' });
  item.title = req.body.title ?? item.title;
  item.description = req.body.description ?? item.description;
  res.json(item);
});
app.delete('/api/items/:id', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  items = items.filter(i => i.id !== id);
  res.json({ message: 'Deleted' });
});

app.listen(PORT, () => {
  console.log(`Dev backend running on http://localhost:${PORT}`);
});