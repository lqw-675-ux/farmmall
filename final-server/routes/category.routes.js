const router = require('express').Router();
const controller = require('../controllers/category.controller');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// 查询分类不需要登录；增改删必须管理员
router.get('/', controller.list);
router.post('/', auth, admin, controller.create);
router.put('/:id', auth, admin, controller.update);
router.delete('/:id', auth, admin, controller.remove);

module.exports = router;
