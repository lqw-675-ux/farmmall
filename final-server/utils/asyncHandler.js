// 包装异步控制器，自动把 Promise 异常交给错误处理中间件
module.exports = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
