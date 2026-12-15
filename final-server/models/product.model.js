const pool = require('../config/db');

// 动态条件只由固定字符串拼接，所有值一律通过 ? 占位符传入
const list = async ({ categoryId, keyword, offset, size }) => {
  const where = [];
  const params = [];

  if (categoryId !== undefined && categoryId !== null) {
    where.push('category_id = ?');
    params.push(categoryId);
  }
  if (keyword) {
    where.push('(name LIKE ? OR subtitle LIKE ?)');
    params.push(`%${keyword}%`, `%${keyword}%`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [rows] = await pool.execute(
    `SELECT * FROM products ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM products ${whereSql}`,
    params
  );

  return { rows, total: countRows[0].total };
};

const findById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM products WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
};

// fields 的键来自服务层白名单，值全部参数化
const create = async (fields) => {
  const columns = Object.keys(fields);
  const placeholders = columns.map(() => '?').join(', ');
  const [result] = await pool.execute(
    `INSERT INTO products (${columns.join(', ')}) VALUES (${placeholders})`,
    columns.map((key) => fields[key])
  );
  return result.insertId;
};

const update = async (id, fields) => {
  const columns = Object.keys(fields);
  if (!columns.length) return false;
  const sets = columns.map((key) => `${key} = ?`);
  const params = columns.map((key) => fields[key]);
  params.push(id);
  const [result] = await pool.execute(
    `UPDATE products SET ${sets.join(', ')} WHERE id = ?`,
    params
  );
  return result.affectedRows > 0;
};

const remove = async (id) => {
  const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const countByCategory = async (categoryId) => {
  const [rows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM products WHERE category_id = ?',
    [categoryId]
  );
  return rows[0].total;
};

module.exports = { list, findById, create, update, remove, countByCategory };
