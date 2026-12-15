const pool = require('../config/db');

const findByUsername = async (username) => {
  const [rows] = await pool.execute('SELECT * FROM users WHERE username = ? LIMIT 1', [username]);
  return rows[0] || null;
};

const findById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
};

const create = async ({ username, password_hash, phone }) => {
  const [result] = await pool.execute(
    'INSERT INTO users (username, password_hash, phone) VALUES (?, ?, ?)',
    [username, password_hash, phone]
  );
  return result.insertId;
};

module.exports = { findByUsername, findById, create };
