const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Concierto = sequelize.define(
    "Concierto",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 255],
        },
      },
      fecha: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
          isDate: true,
          isAfter: new Date().toISOString().split("T")[0],
        },
      },
      lugar: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 255],
        },
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
      stockOriginal: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
      precioPorBoleto: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      activo: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: "conciertos",
      timestamps: true,
      indexes: [
        {
          fields: ["fecha"],
        },
        {
          fields: ["activo"],
        },
      ],
    }
  );

  // Métodos de instancia
  Concierto.prototype.getEstadisticas = async function () {
    const reservasConfirmadas = await this.getReservas({
      where: { estado: "confirmada" },
    });

    const reservasPendientes = await this.getReservas({
      where: { estado: "pendiente" },
    });

    const boletosVendidos = reservasConfirmadas.reduce(
      (total, r) => total + r.cantidadBoletos,
      0
    );
    const boletosPendientes = reservasPendientes.reduce(
      (total, r) => total + r.cantidadBoletos,
      0
    );
    const ingresosTotales = reservasConfirmadas.reduce(
      (total, r) => total + parseFloat(r.precioTotal),
      0
    );

    return {
      boletosVendidos,
      boletosDisponibles: this.stock,
      boletosPendientes,
      reservasConfirmadas: reservasConfirmadas.length,
      reservasPendientes: reservasPendientes.length,
      porcentajeVendido: Math.round(
        (boletosVendidos / this.stockOriginal) * 100
      ),
      ingresosTotales,
    };
  };

  return Concierto;
};
