const pool = require('../config/db');

const findByUser = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT c.id, c.quantity, c.created_at,
            p.id AS product_id, p.name AS product_name, p.price, p.stock, p.cover, p.status
     FROM cart c JOIN products p ON p.id = c.product_id
     WHERE c.user_id = ? ORDER BY c.id DESC`,
    [userId]
  );
  return rows;
};

// 下单时使用，仅取必要字段
const findByUserWithProduct = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT c.id AS cart_id, c.quantity, p.id AS product_id
     FROM cart c JOIN products p ON p.id = c.product_id
     WHERE c.user_id = ? ORDER BY c.id ASC`,
    [userId]
  );
  return rows;
};

const findByUserAndProduct = async (userId, productId) => {
  const [rows] = await pool.execute(
    'SELECT * FROM cart WHERE user_id = ? AND product_id = ? LIMIT 1',
    [userId, productId]
  );
  return rows[0] || null;
};

const findById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM cart WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
};

const create = async ({ user_id, product_id, quantity }) => {
  const [result] = await pool.execute(
    'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
    [user_id, product_id, quantity]
  );
  return result.insertId;
};

const updateQuantity = async (id, quantity) => {
  const [result] = await pool.execute(
    'UPDATE cart SET quantity = ? WHERE id = ?',
    [quantity, id]
  );
  return result.affectedRows > 0;
};

const remove = async (id) => {
  const [result] = await pool.execute('DELETE FROM cart WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const clearByUser = async (userId) => {
  const [result] = await pool.execute('DELETE FROM cart WHERE user_id = ?', [userId]);
  return result.affectedRows;
};

module.exports = {
  findByUser,
  findByUserWithProduct,
  findByUserAndProduct,
  findById,
  create,
  updateQuantity,
  remove,
  clearByUser,
};
