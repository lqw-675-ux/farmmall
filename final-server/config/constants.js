require('dotenv').config();

// 统一错误码与默认提示
const ERROR_MESSAGES = {
  0: 'ok',
  40001: '参数错误',
  40101: '未登录或登录已失效',
  40301: '无权限访问',
  40401: '资源不存在',
  40901: '库存不足',
  42901: '请求过于频繁，请稍后再试',
  50001: '服务器错误',
};

const JWT_SECRET = process.env.JWT_SECRET || 'farm_mall_dev_secret_change_me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// 订单状态字典
const ORDER_STATUS = {
  0: '待付款',
  1: '待发货',
  2: '待收货',
  3: '已完成',
  4: '已取消',
};

module.exports = {
  ERROR_MESSAGES,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  ORDER_STATUS,
};
