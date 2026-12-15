const AppError = require('../utils/AppError');

// 必须放在 auth 之后：先确认登录，再判断 role === 1
module.exports = (req, res, next) => {
  if (!req.user) return next(new AppError(40101, '未登录，请先登录'));
  if (Number(req.user.role) !== 1) return next(new AppError(40301, '无权限访问该接口'));
  return next();
};
