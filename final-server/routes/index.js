const express = require('express');
const router = express.Router();

// 根路径提示：这里只是接口服务，不是网页界面
router.get('/', (req, res) => {
  res.json({
    code: 0,
    message: '乡村振兴助农商城后端接口已启动',
    data: {
      note: '这里是 API 服务，没有页面。PC 管理端请打开 http://localhost:5174/，移动端请用 HBuilderX 运行。',
      examples: ['/api/health', '/api/categories', '/api/products', '/api/auth/login']
    }
  });
});

// 健康检查：不依赖数据库，用来确认服务活着
router.get('/health', (req, res) => {
  res.json({ code: 0, message: 'ok', data: { status: 'up' } });
});

router.use('/auth', require('./auth.routes'));
router.use('/categories', require('./category.routes'));
router.use('/products', require('./product.routes'));
router.use('/cart', require('./cart.routes'));
router.use('/orders', require('./order.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/upload', require('./upload.routes'));
router.use('/addresses', require('./address.routes'));

module.exports = router;
