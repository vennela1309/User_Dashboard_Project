const express = require('express');
const router = express.Router();
const db = require('../database');

const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);

// GET all users
router.get('/', (req, res) => {
  const sql = 'SELECT * FROM users ORDER BY id DESC';
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'success', data: rows });
  });
});

// GET by id
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'success', data: row });
  });
});

// CREATE
router.post('/', (req, res) => {
  const { name, email, phone = '', role = '' } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email format' });

  const sql = 'INSERT INTO users (name, email, phone, role) VALUES (?, ?, ?, ?)';
  db.run(sql, [name, email, phone, role], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE')) return res.status(409).json({ error: 'Email already exists' });
      return res.status(500).json({ error: err.message });
    }
    const newId = this.lastID;
    db.get('SELECT * FROM users WHERE id = ?', [newId], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json({ message: 'created', data: row });
    });
  });
});

// UPDATE
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, phone = '', role = '' } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email format' });

  const sql = 'UPDATE users SET name = ?, email = ?, phone = ?, role = ? WHERE id = ?';
  db.run(sql, [name, email, phone, role, id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
    db.get('SELECT * FROM users WHERE id = ?', [id], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json({ message: 'updated', data: row });
    });
  });
});

// DELETE
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM users WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'deleted', data: { id } });
  });
});

module.exports = router;
