const pool = require('../config/db');

const findByUser = async (userId, offset, size) => {
  const [rows] = await pool.execute(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT ? OFFSET ?',
    [userId, size, offset]
  );
  const [countRows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM orders WHERE user_id = ?',
    [userId]
  );
  return { rows, total: countRows[0].total };
};

const adminFindAll = async ({ status, offset, size }) => {
  const where = status === undefined ? '' : 'WHERE status = ?';
  const params = status === undefined ? [] : [status];
  const [rows] = await pool.execute(
    `SELECT * FROM orders ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM orders ${where}`,
    params
  );
  return { rows, total: countRows[0].total };
};

const findById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM orders WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
};

const findItems = async (orderId) => {
  const [rows] = await pool.execute(
    'SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC',
    [orderId]
  );
  return rows;
};

const create = async (conn, { order_no, user_id, total_amount, receiver, phone, address }) => {
  const [result] = await conn.execute(
    `INSERT INTO orders (order_no, user_id, total_amount, status, receiver, phone, address)
     VALUES (?, ?, ?, 0, ?, ?, ?)`,
    [order_no, user_id, total_amount, receiver, phone, address]
  );
  return result.insertId;
};

const addItem = async (conn, item) => {
  const [result] = await conn.execute(
    `INSERT INTO order_items (order_id, product_id, product_name, price, quantity, subtotal)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [item.order_id, item.product_id, item.product_name, item.price, item.quantity, item.subtotal]
  );
  return result.insertId;
};

const updateStatus = async (id, status) => {
  const [result] = await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  return result.affectedRows > 0;
};

module.exports = {
  findByUser,
  adminFindAll,
  findById,
  findItems,
  create,
  addItem,
  updateStatus,
};
