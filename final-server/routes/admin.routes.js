const router = require('express').Router();
const controller = require('../controllers/order.controller');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// 管理端订单接口：先登录，再判断 role === 1
router.use(auth, admin);

router.get('/orders', controller.adminList);
router.put('/orders/:id/status', controller.adminUpdateStatus);

module.exports = router;
