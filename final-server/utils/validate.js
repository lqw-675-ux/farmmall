const AppError = require('./AppError');

// 正整数
const isPositiveInt = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0;
};

// 解析路径/查询参数中的 ID，非法则抛 40001
const parseId = (value) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new AppError(40001, 'ID 参数错误');
  return n;
};

// 分页：page 最小 1，size 最小 1 最大 50
const parsePagination = (query = {}) => {
  let page = parseInt(query.page, 10);
  let size = parseInt(query.size, 10);
  if (!Number.isFinite(page) || page < 1) page = 1;
  if (!Number.isFinite(size) || size < 1) size = 10;
  if (size > 50) size = 50;
  return { page, size, offset: (page - 1) * size };
};

// 中国大陆手机号
const isPhone = (value) => /^1[3-9]\d{9}$/.test(String(value || ''));

// 统一转成数组（images 支持字符串或数组）
const toArray = (value) => {
  if (value === null || value === undefined || value === '') return [];
  return Array.isArray(value) ? value : [value];
};

module.exports = {
  isPositiveInt,
  parseId,
  parsePagination,
  isPhone,
  toArray,
};
