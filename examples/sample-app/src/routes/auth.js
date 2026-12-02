const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');
const router = express.Router();

const MAX_FAILED = 5;            // failed sign-ins before lockout
const LOCK_MINUTES = 15;         // how long the lockout lasts
const SESSION_MINUTES = 30;      // idle session timeout

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const [[failed]] = await db.query(
    'SELECT COUNT(*) AS n FROM login_attempts WHERE username = ? AND success = 0 AND at > NOW() - INTERVAL ? MINUTE',
    [username, LOCK_MINUTES]);
  if (failed.n >= MAX_FAILED) {
    return res.status(429).send('Account locked. Try again in 15 minutes');
  }
  const [[user]] = await db.query('SELECT id, name, role, password_hash FROM users WHERE username = ?', [username]);
  const ok = user && await bcrypt.compare(password, user.password_hash);
  await db.query('INSERT INTO login_attempts (username, success) VALUES (?, ?)', [username, ok ? 1 : 0]);
  if (!ok) return res.status(401).send('Invalid credentials');
  req.session.user = { id: user.id, name: user.name, role: user.role };
  req.session.cookie.maxAge = SESSION_MINUTES * 60 * 1000;
  const [[stats]] = await db.query("SELECT COUNT(*) AS open_orders FROM orders WHERE status != 'done'");
  res.render('dashboard', { user: req.session.user, stats });
});

router.post('/logout', (req, res) => req.session.destroy(() => res.redirect('/login')));
module.exports = router;
