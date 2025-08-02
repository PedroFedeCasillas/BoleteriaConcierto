'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('reservas', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      nombre: {
        type: Sequelize.STRING,
        allowNull: false
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false
      },
      cantidadBoletos: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      precioPorBoleto: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      precioTotal: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      estado: {
        type: Sequelize.ENUM('pendiente', 'confirmada', 'cancelada'),
        defaultValue: 'pendiente',
        allowNull: false
      },
      fechaReserva: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
        allowNull: false
      },
      fechaConfirmacion: {
        type: Sequelize.DATE,
        allowNull: true
      },
      fechaCancelacion: {
        type: Sequelize.DATE,
        allowNull: true
      },
      conciertoId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'conciertos',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // Crear índices
    await queryInterface.addIndex('reservas', ['estado']);
    await queryInterface.addIndex('reservas', ['fechaReserva']);
    await queryInterface.addIndex('reservas', ['email']);
    await queryInterface.addIndex('reservas', ['conciertoId']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('reservas');
  }
};