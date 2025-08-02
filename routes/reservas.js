const express = require('express');
const ReservasController = require('../controllers/reservasController');
const { validateReservation, validateCancellation, validateConfirmation } = require('../middleware/validation');

const router = express.Router();
const reservasController = new ReservasController();

/**
 * POST /reservar
 * Crea una nueva reserva pendiente
 */
router.post('/reservar', validateReservation, (req, res) => {
  reservasController.realizarReserva(req, res);
});

/**
 * POST /cancelar
 * Cancela una reserva pendiente
 */
router.post('/cancelar', validateCancellation, (req, res) => {
  reservasController.cancelarReserva(req, res);
});

/**
 * POST /confirmar
 * Confirma una reserva pendiente
 */
router.post('/confirmar', validateConfirmation, (req, res) => {
  reservasController.confirmarReserva(req, res);
});

/**
 * GET /reservas
 * Obtiene todas las reservas (confirmadas y pendientes)
 */
router.get('/reservas', (req, res) => {
  reservasController.obtenerReservas(req, res);
});

/**
 * GET /reserva/:reservaId
 * Obtiene el estado de una reserva específica
 */
router.get('/reserva/:reservaId', (req, res) => {
  reservasController.obtenerEstadoReserva(req, res);
});

module.exports = router;