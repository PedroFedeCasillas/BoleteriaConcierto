const { Reserva, Concierto, sequelize } = require('../models');

class ReservationCleaner {
  constructor(intervalMinutes = 1) {
    this.intervalMinutes = intervalMinutes;
    this.cleanupInterval = null;
  }

  start() {
    console.log(`🧹 Iniciando limpieza automática cada ${this.intervalMinutes} minutos`);
    
    this.cleanupInterval = setInterval(async () => {
      await this.cleanExpiredReservations();
    }, this.intervalMinutes * 60 * 1000);

    // Ejecutar limpieza inicial
    this.cleanExpiredReservations();
  }

  stop() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log('🛑 Limpieza automática detenida');
    }
  }

  async cleanExpiredReservations() {
    try {
      const transaction = await sequelize.transaction();
      
      try {
        const now = new Date();
        const timeoutMinutes = process.env.RESERVATION_TIMEOUT_MINUTES || 15;
        const cutoffTime = new Date(now.getTime() - (timeoutMinutes * 60 * 1000));
        
        // Buscar reservas expiradas
        const expiredReservations = await Reserva.findAll({
          where: {
            estado: 'pendiente',
            fechaReserva: {
              [sequelize.Sequelize.Op.lt]: cutoffTime
            }
          },
          include: [{
            model: Concierto,
            as: 'concierto'
          }],
          transaction
        });

        if (expiredReservations.length > 0) {
          // Agrupar por concierto para actualizar stock
          const stockUpdates = {};
          
          for (const reserva of expiredReservations) {
            const conciertoId = reserva.conciertoId;
            if (!stockUpdates[conciertoId]) {
              stockUpdates[conciertoId] = 0;
            }
            stockUpdates[conciertoId] += reserva.cantidadBoletos;
          }

          // Marcar reservas como canceladas
          await Reserva.update(
            { 
              estado: 'cancelada',
              fechaCancelacion: now
            },
            {
              where: {
                id: expiredReservations.map(r => r.id)
              },
              transaction
            }
          );

          // Actualizar stock de conciertos
          for (const [conciertoId, boletosALiberar] of Object.entries(stockUpdates)) {
            await Concierto.increment('stock', {
              by: boletosALiberar,
              where: { id: conciertoId },
              transaction
            });
          }

          await transaction.commit();

          const totalBoletos = Object.values(stockUpdates).reduce((sum, boletos) => sum + boletos, 0);
          console.log(`🔄 Limpieza automática: ${expiredReservations.length} reservas expiradas`);
          console.log(`📈 Stock liberado: ${totalBoletos} boletos`);
        } else {
          await transaction.commit();
        }
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    } catch (error) {
      console.error('Error en limpieza automática:', error.message);
    }
  }

  async getReservationTimeLeft(reservationId) {
    try {
      const reservation = await Reserva.findByPk(reservationId);
      
      if (!reservation) {
        return null;
      }

      return reservation.getTimeLeft();
    } catch (error) {
      console.error('Error calculando tiempo restante:', error.message);
      return null;
    }
  }
}

module.exports = ReservationCleaner;