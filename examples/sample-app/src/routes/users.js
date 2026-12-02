const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');
const requireRole = require('../middleware/requireRole');
const router = express.Router();
router.use(requireRole('admin'));

router.get('/users', async (req, res) => {
  const [users] = await db.query('SELECT id, name, username, role FROM users ORDER BY name');
  res.render('users/list', { users });
});

router.post('/users', async (req, res) => {
  const { name, username, password, role } = req.body;
  if (!name || !username || !password) return res.status(400).send('All fields are required');
  if (!['admin', 'staff'].includes(role)) return res.status(400).send('Invalid role');
  const [[taken]] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
  if (taken) return res.status(409).send('Username already taken');
  await db.query('INSERT INTO users (name, username, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, username, await bcrypt.hash(password, 10), role]);
  res.redirect('/users');
});

router.post('/users/:id/delete', async (req, res) => {
  if (Number(req.params.id) === req.session.user.id) return res.status(400).send('You cannot delete your own account');
  const [[target]] = await db.query('SELECT role FROM users WHERE id = ?', [req.params.id]);
  const [[admins]] = await db.query("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'");
  if (target.role === 'admin' && admins.n <= 1) return res.status(400).send('Cannot delete the last admin');
  await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.redirect('/users');
});
module.exports = router;
