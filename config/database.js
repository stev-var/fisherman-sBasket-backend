const { Sequelize } = require("sequelize");
require("dotenv").config();

const dialect =
  process.env.DB_DIALECT ||
  (process.env.DATABASE_NAME
    ? "postgres"
    : process.env.DB_FILE
    ? "sqlite"
    : "sqlite");
const sequelizeConfig = {
  dialect,
  logging: false, // Can set to console.log to debug database SQL queries
};

if (dialect === "sqlite") {
  sequelizeConfig.storage = process.env.DB_FILE || "database.sqlite";
} else {
  sequelizeConfig.host = process.env.DATABASE_HOST || "localhost";
  sequelizeConfig.port = process.env.DATABASE_PORT || 5432;
  sequelizeConfig.username = process.env.DATABASE_USER || "postgres";
  sequelizeConfig.password = process.env.DATABASE_PASSWORD || "newpassword";
  sequelizeConfig.database = process.env.DATABASE_NAME || "fishing";
}

const sequelize = new Sequelize(sequelizeConfig);

module.exports = sequelize;
