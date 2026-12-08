const router = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { getHubs, toggleHub } = require('../controllers/hubController');

router.get('/', getHubs);
router.patch('/:id', authGuard, authorize('agent'), toggleHub);

module.exports = router;
