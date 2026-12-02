const express = require('express');
const db = require('../db');
const requireRole = require('../middleware/requireRole');
const router = express.Router();
router.use(requireRole('admin'));

router.get('/products', async (req, res) => {
  const [products] = await db.query('SELECT id, name, price, archived FROM products ORDER BY name');
  res.render('products/list', { products });
});

router.post('/products', async (req, res) => {
  const { name, price } = req.body;
  if (!name) return res.status(400).send('Name is required');
  if (!(Number(price) > 0)) return res.status(400).send('Price must be greater than 0');
  await db.query('INSERT INTO products (name, price) VALUES (?, ?)', [name, price]);
  res.redirect('/products');
});

router.post('/products/:id', async (req, res) => {
  const { name, price } = req.body;
  if (!(Number(price) > 0)) return res.status(400).send('Price must be greater than 0');
  await db.query('UPDATE products SET name = ?, price = ? WHERE id = ?', [name, price, req.params.id]);
  res.redirect('/products');
});

router.post('/products/:id/archive', async (req, res) => {
  await db.query('UPDATE products SET archived = 1 WHERE id = ?', [req.params.id]);
  res.redirect('/products');
});
module.exports = router;
