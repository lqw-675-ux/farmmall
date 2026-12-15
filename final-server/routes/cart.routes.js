const router = require('express').Router();
const controller = require('../controllers/cart.controller');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', controller.list);
router.post('/', controller.add);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);
router.delete('/', controller.clear);

module.exports = router;
