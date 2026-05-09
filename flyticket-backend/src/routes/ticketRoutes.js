const router  = require('express').Router();
const { protect, protectUser } = require('../middleware/authMiddleware');
const { bookTicket, bookGroupTickets, getTicketsByEmail, getAllTickets, searchByPnr, getMyFlights ,
  bookRoundTripTickets, updateTicket, deleteTicket
} = require('../controllers/ticketController');

router.post('/',            bookTicket);
router.post('/group',       bookGroupTickets);
router.post('/roundtrip',   bookRoundTripTickets);
router.get('/search',       searchByPnr);
router.get('/my-flights',   protectUser, getMyFlights);
router.get('/all',          protect, getAllTickets);
router.put('/:id',          protect, updateTicket);
router.delete('/:id',       protect, deleteTicket);
router.get('/:email',       getTicketsByEmail);

module.exports = router;