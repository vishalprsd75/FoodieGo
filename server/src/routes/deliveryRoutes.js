const express = require('express');
const router = express.Router();
const {
  getDeliveryDashboard,
  getPendingDeliveries,
  getActiveDelivery,
  acceptDelivery,
  rejectDelivery,
  updateDeliveryStatus,
  getDeliveryHistory,
  toggleAvailability,
  getEarningsHistory,
} = require('../controllers/deliveryController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('delivery'));

router.get('/dashboard', getDeliveryDashboard);
router.get('/pending', getPendingDeliveries);
router.get('/active', getActiveDelivery);
router.get('/history', getDeliveryHistory);
router.get('/earnings', getEarningsHistory);
router.put('/toggle-availability', toggleAvailability);
router.put('/availability', toggleAvailability);

router.put('/:id/accept', acceptDelivery);
router.put('/:id/reject', rejectDelivery);
router.put('/:id/status', updateDeliveryStatus);
router.put('/orders/:id/accept', acceptDelivery);
router.put('/orders/:id/reject', rejectDelivery);
router.put('/orders/:id/status', updateDeliveryStatus);

module.exports = router;
