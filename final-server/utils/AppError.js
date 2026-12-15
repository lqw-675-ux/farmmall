/**
 * 业务异常类。抛出后由 middleware/errorHandler.js 统一转成标准响应，
 * 不会把堆栈信息返回给前端。
 */
class AppError extends Error {
  constructor(code, message, status = 200) {
    super(message || '请求失败');
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.isOperational = true;
    Error.captureStackTrace(this, AppError);
  }
}

module.exports = AppError;
