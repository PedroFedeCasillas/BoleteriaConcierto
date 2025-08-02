"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert(
      "conciertos",
      [
        {
          nombre: "Concierto de Rock Sinfónico",
          fecha: "2025-09-15",
          lugar: "Movistar Arena",
          stock: 100,
          stockOriginal: 100,
          precioPorBoleto: 75.0,
          activo: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      {}
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete("conciertos", null, {});
  },
};
