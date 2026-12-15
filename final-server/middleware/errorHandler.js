const AppError = require('../utils/AppError');
const { ERROR_MESSAGES } = require('../config/constants');

/**
 * 统一错误处理中间件（必须是 4 个参数）。
 * 只返回业务错误码与友好提示，绝不向前端输出堆栈或 SQL 细节。
 */
module.exports = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  let code = 50001;
  let message = ERROR_MESSAGES[50001];

  if (err instanceof AppError || (err && err.isOperational && ERROR_MESSAGES[err.code])) {
    code = err.code;
    message = err.message || ERROR_MESSAGES[code];
  } else if (err && err.type === 'entity.parse.failed') {
    code = 40001;
    message = '请求体 JSON 格式错误';
  } else if (err && err.code === 'ER_DUP_ENTRY') {
    code = 40001;
    message = '数据已存在，请勿重复提交';
  } else if (err && err.code === 'ER_NO_REFERENCED_ROW_2') {
    code = 40001;
    message = '关联数据不存在';
  } else if (err && err.code === 'ER_DATA_TOO_LONG') {
    code = 40001;
    message = '字段内容过长';
  } else {
    // 仅在服务端打印，前端看不到
    console.error('[ServerError]', err && err.message);
  }

  return res.status(200).json({
    code,
    message: message || ERROR_MESSAGES[code] || ERROR_MESSAGES[50001],
    data: null,
  });
};
