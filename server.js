const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const conciertoRoutes = require('./routes/concierto');
const reservasRoutes = require('./routes/reservas');
const ReservationCleaner = require('./utils/reservationCleaner');
const DatabaseManager = require('./utils/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Inicializar limpiador de reservas
const reservationCleaner = new ReservationCleaner(
  process.env.CLEANUP_INTERVAL_MINUTES || 1
);

// Middleware de seguridad y logging
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Middleware para logging personalizado
app.use((req, res, next) => {
  console.log(`📡 ${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API de Reserva de Boletos funcionando correctamente',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Documentación de la API
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API de Reserva de Boletos para Concierto',
    version: '1.0.0',
    endpoints: {
      concierto: 'GET /concierto - Información del concierto',
      reservar: 'POST /reservar - Crear reserva pendiente',
      cancelar: 'POST /cancelar - Cancelar reserva pendiente',
      confirmar: 'POST /confirmar - Confirmar reserva pendiente',
      reservas: 'GET /reservas - Lista de todas las reservas',
      estado: 'GET /reserva/:id - Estado de reserva específica',
      health: 'GET /health - Estado de la API'
    },
    features: [
      'Reservas con límite de tiempo de 15 minutos',
      'Limpieza automática de reservas expiradas',
      'Gestión de stock en tiempo real',
      'Validación completa de datos',
      'Logging detallado'
    ]
  });
});

// Rutas principales
app.use('/', conciertoRoutes);
app.use('/', reservasRoutes);

// Middleware de manejo de errores
app.use((err, req, res, next) => {
  console.error('💥 Error no manejado:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    timestamp: new Date().toISOString()
  });
});

// Middleware para rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint no encontrado',
    availableEndpoints: [
      'GET /',
      'GET /health',
      'GET /concierto',
      'POST /reservar',
      'POST /cancelar',
      'POST /confirmar',
      'GET /reservas',
      'GET /reserva/:id'
    ]
  });
});

// Función para inicializar la aplicación
async function startServer() {
  try {
    // Inicializar base de datos
    await DatabaseManager.initialize();
    await DatabaseManager.runSeeders();
    
    // Iniciar servidor
    const server = app.listen(PORT, () => {
      console.log('🎵 ================================');
      console.log('🎫 API de Reserva de Boletos');
      console.log('🎵 ================================');
      console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
      console.log(`🌐 URL: http://localhost:${PORT}`);
      console.log(`📋 Documentación: http://localhost:${PORT}`);
      console.log(`💚 Health Check: http://localhost:${PORT}/health`);
      console.log('🎵 ================================');
      
      // Iniciar limpieza automática
      reservationCleaner.start();
    });

    // Manejo graceful de cierre
    process.on('SIGTERM', async () => {
      console.log('🛑 Recibida señal SIGTERM, cerrando servidor...');
      reservationCleaner.stop();
      await DatabaseManager.close();
      server.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      console.log('\n🛑 Recibida señal SIGINT, cerrando servidor...');
      reservationCleaner.stop();
      await DatabaseManager.close();
      server.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
      });
    });
    
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error.message);
    process.exit(1);
  }
}

// Iniciar aplicación
startServer();
module.exports = app;