const { sequelize } = require("../models");

class DatabaseManager {
  static async initialize() {
    try {
      console.log("🔌 Conectando a la base de datos...");

      // Verificar conexión
      await sequelize.authenticate();
      console.log("✅ Conexión a PostgreSQL establecida correctamente");

      // Sincronizar modelos (solo en desarrollo)
      if (process.env.NODE_ENV === "development") {
        await sequelize.sync({ alter: true });
        console.log("🔄 Modelos sincronizados con la base de datos");
      }

      return true;
    } catch (error) {
      console.error("❌ Error conectando a la base de datos:", error.message);
      throw error;
    }
  }

  static async close() {
    try {
      await sequelize.close();
      console.log("🔌 Conexión a la base de datos cerrada");
    } catch (error) {
      console.error("Error cerrando conexión:", error.message);
    }
  }

  static async runMigrations() {
    try {
      const { Umzug, SequelizeStorage } = require("umzug");

      const umzug = new Umzug({
        migrations: {
          glob: "migrations/*.js",
        },
        context: sequelize.getQueryInterface(),
        storage: new SequelizeStorage({ sequelize }),
        logger: console,
      });

      await umzug.up();
      console.log("✅ Migraciones ejecutadas correctamente");
    } catch (error) {
      console.error("❌ Error ejecutando migraciones:", error.message);
      throw error;
    }
  }

  static async runSeeders() {
    try {
      const { Concierto } = require("../models");

      // Verificar si ya existe un concierto
      const existingConcert = await Concierto.findOne();

      if (!existingConcert) {
        await Concierto.create({
          nombre: "Concierto de Rock Sinfónico",
          fecha: "2025-09-15",
          lugar: "Movistar Arena",
          stock: 100,
          stockOriginal: 100,
          precioPorBoleto: 75.0,
          activo: true,
        });
        console.log("✅ Datos de ejemplo creados");
      } else {
        console.log("ℹ️ Datos de ejemplo ya existen");
      }
    } catch (error) {
      console.error("❌ Error ejecutando seeders:", error.message);
      throw error;
    }
  }
}

module.exports = DatabaseManager;
