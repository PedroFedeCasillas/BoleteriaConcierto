const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Crear instancia de Sequelize
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    pool: dbConfig.pool
  }
);

// Importar modelos
const Concierto = require('./concierto')(sequelize);
const Reserva = require('./reserva')(sequelize);

// Definir asociaciones
Concierto.hasMany(Reserva, {
  foreignKey: 'conciertoId',
  as: 'reservas'
});

Reserva.belongsTo(Concierto, {
  foreignKey: 'conciertoId',
  as: 'concierto'
});

// Exportar modelos y conexión
const db = {
  sequelize,
  Sequelize,
  Concierto,
  Reserva
};

module.exports = db;