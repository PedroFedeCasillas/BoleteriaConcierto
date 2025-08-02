const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Reserva = sequelize.define(
    "Reserva",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 255],
        },
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          isEmail: true,
          len: [1, 255],
        },
      },
      cantidadBoletos: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
          max: 10,
        },
      },
      precioPorBoleto: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      precioTotal: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },

      // precioTotal: {
      //   type: DataTypes.DECIMAL(10, 2),
      //   allowNull: false,
      //   validate: {
      //     min: 0
      //   }
      // },
      estado: {
        type: DataTypes.ENUM("pendiente", "confirmada", "cancelada"),
        defaultValue: "pendiente",
        allowNull: false,
      },
      fechaReserva: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        allowNull: false,
      },
      fechaConfirmacion: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      fechaCancelacion: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      conciertoId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "conciertos",
          key: "id",
        },
      },
    },
    {
      tableName: "reservas",
      timestamps: true,
      indexes: [
        {
          fields: ["estado"],
        },
        {
          fields: ["fechaReserva"],
        },
        {
          fields: ["email"],
        },
        {
          fields: ["conciertoId"],
        },
      ],
    }
  );

  // Métodos de instancia
  Reserva.prototype.isExpired = function () {
    if (this.estado !== "pendiente") return false;

    const now = new Date();
    const reservationTime = new Date(this.fechaReserva);
    const timeDiff = (now - reservationTime) / (1000 * 60); // en minutos

    return timeDiff >= (process.env.RESERVATION_TIMEOUT_MINUTES || 15);
  };

  Reserva.prototype.getTimeLeft = function () {
    if (this.estado !== "pendiente") return 0;

    const now = new Date();
    const reservationTime = new Date(this.fechaReserva);
    const elapsed = (now - reservationTime) / (1000 * 60); // en minutos
    const timeLeft = (process.env.RESERVATION_TIMEOUT_MINUTES || 15) - elapsed;

    return Math.max(0, timeLeft);
  };

  // Hooks
  Reserva.beforeCreate((reserva) => {
    reserva.precioTotal = reserva.cantidadBoletos * reserva.precioPorBoleto;
    reserva.email = reserva.email.toLowerCase().trim();
    reserva.nombre = reserva.nombre.trim();
  });

  Reserva.beforeUpdate((reserva) => {
    if (
      reserva.changed("cantidadBoletos") ||
      reserva.changed("precioPorBoleto")
    ) {
      reserva.precioTotal = reserva.cantidadBoletos * reserva.precioPorBoleto;
    }

    if (reserva.changed("email")) {
      reserva.email = reserva.email.toLowerCase().trim();
    }

    if (reserva.changed("nombre")) {
      reserva.nombre = reserva.nombre.trim();
    }
  });

  return Reserva;
};
