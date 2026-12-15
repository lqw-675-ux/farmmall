const router = require('express').Router();
const controller = require('../controllers/product.controller');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.get('/', controller.list);
router.get('/:id', controller.detail);
router.post('/', auth, admin, controller.create);
router.put('/:id', auth, admin, controller.update);
router.delete('/:id', auth, admin, controller.remove);

module.exports = router;
