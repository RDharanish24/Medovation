const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`DB Connection Error: ${error.message}`);
    console.warn('RUNNING IN MOCK MODE: Database-dependent features will fail.');
    // Proceed without exiting to allow the server to start for UI exploration
  }
};

module.exports = connectDB;