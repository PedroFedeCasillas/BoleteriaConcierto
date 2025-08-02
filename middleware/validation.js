const validateReservation = (req, res, next) => {
  const { nombre, email, cantidadBoletos } = req.body;

  // Validar campos requeridos
  if (!nombre || !email || !cantidadBoletos) {
    return res.status(400).json({
      success: false,
      message: 'Faltan campos requeridos: nombre, email, cantidadBoletos'
    });
  }

  // Validar email básico
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Email no válido'
    });
  }

  // Validar cantidad de boletos
  if (!Number.isInteger(cantidadBoletos) || cantidadBoletos <= 0 || cantidadBoletos > 10) {
    return res.status(400).json({
      success: false,
      message: 'La cantidad de boletos debe ser un número entero entre 1 y 10'
    });
  }

  next();
};

const validateCancellation = (req, res, next) => {
  const { reservaId } = req.body;

  if (!reservaId) {
    return res.status(400).json({
      success: false,
      message: 'ID de reserva requerido'
    });
  }

  next();
};

const validateConfirmation = (req, res, next) => {
  const { reservaId } = req.body;

  if (!reservaId) {
    return res.status(400).json({
      success: false,
      message: 'ID de reserva requerido'
    });
  }

  next();
};

module.exports = {
  validateReservation,
  validateCancellation,
  validateConfirmation
};