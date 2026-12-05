const mongoose = require("mongoose");

function connectDB() {
  mongoose.set("strictQuery", true);
  return mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000
  }).then(() => {
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
  });
}

module.exports = connectDB;
