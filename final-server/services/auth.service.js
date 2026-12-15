const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');
const AppError = require('../utils/AppError');
const { maskPhone } = require('../utils/mask');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/constants');

// 对外输出用户：绝不返回 password_hash，手机号一律脱敏
const sanitizeUser = (user) => ({
  id: user.id,
  username: user.username,
  role: Number(user.role),
  phone: maskPhone(user.phone),
  created_at: user.created_at,
  updated_at: user.updated_at,
});

const register = async (body = {}) => {
  const { username, password, phone } = body;
  if (!username || !String(username).trim()) throw new AppError(40001, '用户名不能为空');
  if (String(username).trim().length < 2) throw new AppError(40001, '用户名至少 2 个字符');
  if (!password || String(password).length < 6) throw new AppError(40001, '密码至少 6 位');
  if (!/^1[3-9]\d{9}$/.test(String(phone || ''))) throw new AppError(40001, '手机号格式不正确');

  const name = String(username).trim();
  if (await userModel.findByUsername(name)) throw new AppError(40001, '用户名已存在');

  const password_hash = await bcrypt.hash(String(password), 10);
  const id = await userModel.create({ username: name, password_hash, phone: String(phone) });
  const user = await userModel.findById(id);
  return sanitizeUser(user);
};

const login = async (body = {}) => {
  const { username, password } = body;
  if (!username || !password) throw new AppError(40001, '用户名和密码不能为空');

  const user = await userModel.findByUsername(String(username).trim());
  if (!user) throw new AppError(40001, '用户名或密码错误');

  const matched = await bcrypt.compare(String(password), user.password_hash);
  if (!matched) throw new AppError(40001, '用户名或密码错误');

  const token = jwt.sign(
    { id: user.id, username: user.username, role: Number(user.role) },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return { token, user: sanitizeUser(user) };
};

const getProfile = async (id) => {
  const user = await userModel.findById(id);
  if (!user) throw new AppError(40401, '用户不存在');
  return sanitizeUser(user);
};

module.exports = { register, login, getProfile };
