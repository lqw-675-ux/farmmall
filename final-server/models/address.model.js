const pool = require('../config/db');

const findByUser = async (userId) => {
  const [rows] = await pool.execute(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC',
    [userId]
  );
  return rows;
};

const findById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM addresses WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
};

const create = async (conn, { user_id, receiver, phone, address, is_default }) => {
  const [result] = await conn.execute(
    `INSERT INTO addresses (user_id, receiver, phone, address, is_default)
     VALUES (?, ?, ?, ?, ?)`,
    [user_id, receiver, phone, address, is_default]
  );
  return result.insertId;
};

const clearDefault = async (conn, userId) => {
  await conn.execute('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [userId]);
};

const update = async (conn, id, fields) => {
  const columns = Object.keys(fields);
  if (!columns.length) return false;
  const sets = columns.map((key) => `${key} = ?`);
  const params = columns.map((key) => fields[key]);
  params.push(id);
  const [result] = await conn.execute(
    `UPDATE addresses SET ${sets.join(', ')} WHERE id = ?`,
    params
  );
  return result.affectedRows > 0;
};

const remove = async (id) => {
  const [result] = await pool.execute('DELETE FROM addresses WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = { findByUser, findById, create, clearDefault, update, remove };
