const express = require('express');
const db = require('../db');
const requireRole = require('../middleware/requireRole');
const router = express.Router();
router.use(requireRole('admin', 'staff'));

router.get('/orders', async (req, res) => {
  const [orders] = await db.query(
    'SELECT o.id, c.name AS customer, o.status, o.created_at FROM orders o JOIN customers c ON c.id = o.customer_id ORDER BY o.created_at DESC');
  res.render('orders/list', { orders });
});

router.post('/orders', async (req, res) => {
  const { customer_id, items } = req.body;            // items: [{ product_id, qty }]
  if (!customer_id) return res.status(400).send('Select a customer');
  if (!items || items.length === 0) return res.status(400).send('Add at least one item');
  if (items.some((i) => !(i.qty >= 1))) return res.status(400).send('Quantity must be at least 1');
  const [[customer]] = await db.query('SELECT id FROM customers WHERE id = ?', [customer_id]);
  if (!customer) return res.status(404).send('Customer not found');
  const [order] = await db.query("INSERT INTO orders (customer_id, status, created_by) VALUES (?, 'new', ?)", [customer_id, req.session.user.id]);
  for (const i of items) {
    const [[p]] = await db.query('SELECT price FROM products WHERE id = ? AND archived = 0', [i.product_id]);
    if (!p) return res.status(400).send('Product not available');
    await db.query('INSERT INTO order_items (order_id, product_id, qty, price) VALUES (?, ?, ?, ?)', [order.insertId, i.product_id, i.qty, p.price]);
  }
  res.redirect('/orders');
});

router.post('/orders/:id/status', async (req, res) => {
  const allowed = ['new', 'preparing', 'ready', 'done'];
  if (!allowed.includes(req.body.status)) return res.status(400).send('Invalid status');
  await db.query('UPDATE orders SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
  res.redirect('/orders');
});
module.exports = router;
