const rateLimit = require('express-rate-limit');
const { ERROR_MESSAGES } = require('../config/constants');

// 基础限流：同一 IP 每分钟最多 120 次请求，超限返回业务码 42901
const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(200).json({
      code: 42901,
      message: ERROR_MESSAGES[42901],
      data: null,
    });
  },
});

module.exports = limiter;
