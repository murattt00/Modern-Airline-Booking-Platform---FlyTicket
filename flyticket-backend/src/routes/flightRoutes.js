const router  = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getFlights, getFlightById,
  createFlight, updateFlight, deleteFlight
} = require('../controllers/flightController');

router.get('/',       getFlights);
router.get('/:id',    getFlightById);
router.post('/',      protect, createFlight);
router.put('/:id',    protect, updateFlight);
router.delete('/:id', protect, deleteFlight);

module.exports = router;