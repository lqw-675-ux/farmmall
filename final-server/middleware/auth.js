const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const { JWT_SECRET } = require('../config/constants');

// 解析 Authorization: Bearer <token>，把 { id, username, role } 挂到 req.user
module.exports = (req, res, next) => {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return next(new AppError(40101, '未登录，请先登录'));

  try {
    const payload = jwt.verify(match[1].trim(), JWT_SECRET);
    req.user = {
      id: payload.id,
      username: payload.username,
      role: payload.role,
    };
    return next();
  } catch (err) {
    return next(new AppError(40101, '登录已失效，请重新登录'));
  }
};
