const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

function readUsers() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
}

app.get('/api/users', (req, res) => {
  const users = readUsers();
  res.json(users);
});

app.post('/api/users', (req, res) => {
  const users = readUsers();
  const { name, email, role } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }
  const newUser = {
    id: Date.now().toString(),
    name,
    email,
    role: role || 'user'
  };
  users.unshift(newUser);
  writeUsers(users);
  res.status(201).json(newUser);
});

app.put('/api/users/:id', (req, res) => {
  const users = readUsers();
  const userId = req.params.id;
  const { name, email, role } = req.body;
  const index = users.findIndex((user) => user.id === userId);
  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  users[index] = {
    ...users[index],
    name: name || users[index].name,
    email: email || users[index].email,
    role: role || users[index].role
  };
  writeUsers(users);
  res.json(users[index]);
});

app.delete('/api/users/:id', (req, res) => {
  const users = readUsers();
  const userId = req.params.id;
  const filtered = users.filter((user) => user.id !== userId);
  if (filtered.length === users.length) {
    return res.status(404).json({ error: 'User not found' });
  }
  writeUsers(filtered);
  res.json({ success: true });
});

app.get('/', (req, res) => {
  res.send('User management API is running.');
});

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
