const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Load in-memory DB seed for instant usage without mongo configuration
let { initialDocs } = require('./seedData.js');
let docs = initialDocs;

let users = [
  { id: 'u1', name: 'Aditya', email: 'aditya@lpu.in', password: 'password', role: 'B.Tech CSE Scholar', avatar: null },
  { id: 'u2', name: 'Dr. R. Sharma', email: 'faculty@lpu.in', password: 'password', role: 'Faculty Mentor', avatar: null },
  { id: 'u3', name: 'Kabir Singh', email: 'kabir@lpu.in', password: 'password', role: 'Senior Peer', avatar: null }
];

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  const existing = users.find(u => u.email === email);
  if (existing) return res.status(400).json({ error: 'Email already exists' });
  const newUser = { id: 'u' + Date.now(), name, email, password, role: role || 'B.Tech CSE Scholar', avatar: null };
  users.push(newUser);
  res.status(201).json(newUser);
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (user) return res.json(user);
  res.status(401).json({ error: 'Invalid credentials' });
});

app.get('/api/docs', (req, res) => {
  res.json(docs);
});

app.post('/api/docs', (req, res) => {
  const newDoc = req.body;
  docs.push(newDoc);
  res.status(201).json(newDoc);
});

app.put('/api/docs/:id', (req, res) => {
  const updatedDoc = req.body;
  docs = docs.map(d => d.id === req.params.id ? updatedDoc : d);
  res.json(updatedDoc);
});

// Post a comment to a doc
app.post('/api/docs/:id/comments', (req, res) => {
  const { id } = req.params;
  const newComment = req.body;
  
  docs = docs.map(doc => {
    if (doc.id === id) {
      return {
        ...doc,
        status: doc.status === 'draft' ? 'review' : doc.status,
        comments: [...doc.comments, newComment]
      };
    }
    return doc;
  });
  
  res.status(201).json(newComment);
});

// Resolve a comment
app.put('/api/docs/:docId/comments/:commentId/resolve', (req, res) => {
  const { docId, commentId } = req.params;
  docs = docs.map(doc => {
    if (doc.id === docId) {
      return {
        ...doc,
        comments: doc.comments.map(c => c.id === commentId ? { ...c, resolved: true } : c)
      };
    }
    return doc;
  });
  res.json({ success: true });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend Server running flawlessly on port ${PORT}`);
});
