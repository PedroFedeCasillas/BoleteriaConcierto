const { Reserva, Concierto, sequelize } = require("../models");

class ReservasController {
  async realizarReserva(req, res) {
    try {
      const { nombre, email, cantidadBoletos } = req.body;
      const transaction = await sequelize.transaction();

      try {
        // Obtener concierto activo
        const concierto = await Concierto.findOne({
          where: { activo: true },
          transaction,
        });

        if (!concierto) {
          await transaction.rollback();
          return res.status(404).json({
            success: false,
            message: "No hay conciertos disponibles",
          });
        }

        // Verificar stock disponible
        if (concierto.stock < cantidadBoletos) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: `Stock insuficiente. Disponibles: ${concierto.stock}, Solicitados: ${cantidadBoletos}`,
          });
        }

        // Crear nueva reserva
        const nuevaReserva = await Reserva.create(
          {
            nombre,
            email,
            cantidadBoletos,
            precioPorBoleto: concierto.precioPorBoleto,
            conciertoId: concierto.id,
            estado: "pendiente",
          },
          { transaction }
        );
        console.log("creando nueva reserva", nuevaReserva);

        // Reducir stock
        await concierto.decrement("stock", {
          by: cantidadBoletos,
          transaction,
        });

        // Incluir información del concierto en la respuesta
        const reservaConConcierto = {
          ...nuevaReserva.toJSON(),
          concierto: {
            nombre: concierto.nombre,
            fecha: concierto.fecha,
            lugar: concierto.lugar,
          },
        };

        await transaction.commit();

        console.log(
          `✅ Nueva reserva pendiente: ${nuevaReserva.id} - ${cantidadBoletos} boletos`
        );

        res.status(201).json({
          success: true,
          message:
            "Reserva creada exitosamente. Tienes 15 minutos para confirmarla.",
          data: {
            reserva: reservaConConcierto,
            tiempoLimite: "15 minutos",
            instrucciones:
              "Guarda el ID de reserva para confirmarla o cancelarla",
          },
        });
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    } catch (error) {
      console.error("Error creando reserva:", error.message);

      res.status(500).json({
        success: false,
        message: "Error interno del servidor",
      });
    }
  }

  async cancelarReserva(req, res) {
    try {
      const { reservaId } = req.body;
      const transaction = await sequelize.transaction();

      try {
        const reserva = await Reserva.findOne({
          where: {
            id: reservaId,
            estado: "pendiente",
          },
          include: [
            {
              model: Concierto,
              as: "concierto",
            },
          ],
          transaction,
        });

        if (!reserva) {
          await transaction.rollback();
          return res.status(404).json({
            success: false,
            message: "Reserva no encontrada o ya procesada",
          });
        }

        // Verificar si la reserva no ha expirado
        if (reserva.isExpired()) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: "La reserva ha expirado y no puede ser cancelada",
          });
        }

        // Marcar como cancelada
        await reserva.update(
          {
            estado: "cancelada",
            fechaCancelacion: new Date(),
          },
          { transaction }
        );

        // Liberar stock
        await reserva.concierto.increment("stock", {
          by: reserva.cantidadBoletos,
          transaction,
        });

        await transaction.commit();

        console.log(
          `❌ Reserva cancelada: ${reservaId} - ${reserva.cantidadBoletos} boletos liberados`
        );

        res.json({
          success: true,
          message: "Reserva cancelada exitosamente",
          data: {
            reservaCancelada: reserva,
            stockActual: reserva.concierto.stock + reserva.cantidadBoletos,
          },
        });
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    } catch (error) {
      console.error("Error cancelando reserva:", error.message);

      res.status(500).json({
        success: false,
        message: "Error interno del servidor",
      });
    }
  }

  async confirmarReserva(req, res) {
    try {
      const { reservaId } = req.body;
      const transaction = await sequelize.transaction();

      try {
        const reserva = await Reserva.findOne({
          where: {
            id: reservaId,
            estado: "pendiente",
          },
          include: [
            {
              model: Concierto,
              as: "concierto",
            },
          ],
          transaction,
        });

        if (!reserva) {
          await transaction.rollback();
          return res.status(404).json({
            success: false,
            message: "Reserva no encontrada",
          });
        }

        // Verificar si la reserva no ha expirado
        if (reserva.isExpired()) {
          // Liberar stock de reserva expirada
          await reserva.concierto.increment("stock", {
            by: reserva.cantidadBoletos,
            transaction,
          });

          await reserva.update(
            {
              estado: "cancelada",
              fechaCancelacion: new Date(),
            },
            { transaction }
          );

          await transaction.commit();

          return res.status(400).json({
            success: false,
            message: "La reserva ha expirado",
          });
        }

        // Confirmar reserva
        await reserva.update(
          {
            estado: "confirmada",
            fechaConfirmacion: new Date(),
          },
          { transaction }
        );

        await transaction.commit();

        console.log(
          `✅ Reserva confirmada: ${reservaId} - ${reserva.cantidadBoletos} boletos`
        );

        res.json({
          success: true,
          message: "Reserva confirmada exitosamente",
          data: {
            reserva: reserva,
            stockRestante: reserva.concierto.stock,
          },
        });
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    } catch (error) {
      console.error("Error confirmando reserva:", error.message);

      res.status(500).json({
        success: false,
        message: "Error interno del servidor",
      });
    }
  }

  async obtenerReservas(req, res) {
    try {
      const reservasConfirmadas = await Reserva.findAll({
        where: { estado: "confirmada" },
        include: [
          {
            model: Concierto,
            as: "concierto",
          },
        ],
        order: [["createdAt", "DESC"]],
      });

      const reservasPendientes = await Reserva.findAll({
        where: { estado: "pendiente" },
        include: [
          {
            model: Concierto,
            as: "concierto",
          },
        ],
        order: [["createdAt", "DESC"]],
      });

      // Estadísticas de reservas
      const estadisticas = {
        totalConfirmadas: reservasConfirmadas.length,
        totalPendientes: reservasPendientes.length,
        boletosConfirmados: reservasConfirmadas.reduce(
          (total, r) => total + r.cantidadBoletos,
          0
        ),
        boletosPendientes: reservasPendientes.reduce(
          (total, r) => total + r.cantidadBoletos,
          0
        ),
        ingresosTotales: reservasConfirmadas.reduce(
          (total, r) => total + parseFloat(r.precioTotal),
          0
        ),
      };

      res.json({
        success: true,
        data: {
          reservasConfirmadas,
          reservasPendientes,
          estadisticas,
        },
      });
    } catch (error) {
      console.error("Error obteniendo reservas:", error.message);
      res.status(500).json({
        success: false,
        message: "Error interno del servidor",
      });
    }
  }

  async obtenerEstadoReserva(req, res) {
    try {
      const { reservaId } = req.params;

      const reserva = await Reserva.findByPk(reservaId, {
        include: [
          {
            model: Concierto,
            as: "concierto",
          },
        ],
      });

      if (!reserva) {
        return res.status(404).json({
          success: false,
          message: "Reserva no encontrada",
        });
      }

      let tiempoRestante = null;
      let estado = reserva.estado;

      if (reserva.estado === "pendiente") {
        const timeLeft = reserva.getTimeLeft();
        tiempoRestante = timeLeft > 0 ? `${Math.ceil(timeLeft)} minutos` : null;

        if (timeLeft <= 0) {
          estado = "expirada";
        }
      }

      res.json({
        success: true,
        data: {
          reserva: {
            ...reserva,
            estado,
          },
          tiempoRestante,
        },
      });
    } catch (error) {
      console.error("Error obteniendo estado de reserva:", error.message);
      res.status(500).json({
        success: false,
        message: "Error interno del servidor",
      });
    }
  }
}

module.exports = ReservasController;
