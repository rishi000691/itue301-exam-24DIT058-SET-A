const router = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const ctrl = require('../controllers/parcelController');

router.use(authGuard); // every parcel route needs a logged-in user

router.post('/', authorize('customer'), validateParcel, ctrl.createParcel);
router.get('/my', ctrl.getMyParcels);
router.patch('/:id/cancel', ctrl.cancelParcel);
router.patch('/:id/status', authorize('agent'), ctrl.updateStatus);

module.exports = router;
