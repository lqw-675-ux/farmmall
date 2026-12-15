const router = require('express').Router();
const controller = require('../controllers/order.controller');
const auth = require('../middleware/auth');

router.use(auth);

router.post('/', controller.create);
router.post('/direct', controller.createDirect);
router.get('/', controller.listMine);
router.get('/:id', controller.detail);
router.put('/:id/cancel', controller.cancel);
router.put('/:id/pay', controller.pay);

module.exports = router;
