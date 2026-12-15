const pool = require('../config/db');

const findAll = async () => {
  const [rows] = await pool.execute('SELECT * FROM categories ORDER BY sort ASC, id ASC');
  return rows;
};

const findById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM categories WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
};

const create = async ({ name, sort }) => {
  const [result] = await pool.execute(
    'INSERT INTO categories (name, sort) VALUES (?, ?)',
    [name, sort]
  );
  return result.insertId;
};

const update = async (id, fields) => {
  const sets = Object.keys(fields).map((key) => `${key} = ?`);
  const params = Object.keys(fields).map((key) => fields[key]);
  params.push(id);
  const [result] = await pool.execute(
    `UPDATE categories SET ${sets.join(', ')} WHERE id = ?`,
    params
  );
  return result.affectedRows > 0;
};

const remove = async (id) => {
  const [result] = await pool.execute('DELETE FROM categories WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = { findAll, findById, create, update, remove };
