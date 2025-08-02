const express = require('express');
const ConciertoController = require('../controllers/conciertoController');

const router = express.Router();
const conciertoController = new ConciertoController();

/**
 * GET /concierto
 * Obtiene información completa del concierto
 */
router.get('/concierto', (req, res) => {
  conciertoController.getConcierto(req, res);
});

module.exports = router;