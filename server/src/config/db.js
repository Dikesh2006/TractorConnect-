const mongoose = require('mongoose');
const config = require('./env');

const connectDB = async (customUri) => {
  const uri = customUri || config.mongodbUri;
  try {
    const conn = await mongoose.connect(uri);
    if (!config.isTest) {
      console.log(`[Database] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
      // Drop obsolete legacy unique indexes from single-tenant schema to allow multi-owner services
      try {
        const serviceColl = conn.connection.collection('services');
        const indexes = await serviceColl.indexes();
        for (const idx of indexes) {
          if ((idx.name === 'name_1' || idx.name === 'slug_1') && idx.unique) {
            await serviceColl.dropIndex(idx.name);
            console.log(`[Database Migration] Dropped legacy unique index: ${idx.name}`);
          }
        }
      } catch (migrationErr) {
        // Silently skip if collection does not exist yet or indexes already dropped
      }
    }
    return conn;
  } catch (error) {
    console.error(`[Database Error] Connection failed: ${error.message}`);
    if (!config.isTest) {
      process.exit(1);
    }
    throw error;
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
  } catch (error) {
    console.error(`[Database Error] Disconnection error: ${error.message}`);
  }
};

module.exports = { connectDB, disconnectDB };
