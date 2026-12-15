// 统一响应结构：{ code, message, data }
const sendSuccess = (res, data = null, message = 'ok') =>
  res.status(200).json({ code: 0, message, data });

const sendError = (res, code, message) =>
  res.status(200).json({ code, message, data: null });

module.exports = { sendSuccess, sendError };
