const { Concierto } = require('../models');

class ConciertoController {

  async getConcierto(req, res) {
    try {
      // Obtener el primer concierto activo (en un caso real, podrías pasar el ID)
      const concierto = await Concierto.findOne({
        where: { activo: true }
      });
      
      if (!concierto) {
        return res.status(404).json({
          success: false,
          message: 'No hay conciertos disponibles'
        });
      }

      // Obtener estadísticas
      const estadisticas = await concierto.getEstadisticas();

      res.json({
        success: true,
        data: {
          concierto: {
            id: concierto.id,
            nombre: concierto.nombre,
            fecha: concierto.fecha,
            lugar: concierto.lugar,
            stock: concierto.stock,
            stockOriginal: concierto.stockOriginal,
            precioPorBoleto: parseFloat(concierto.precioPorBoleto)
          },
          estadisticas
        }
      });

    } catch (error) {
      console.error('Error obteniendo información del concierto:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
}

module.exports = ConciertoController;