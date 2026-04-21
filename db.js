const mongoose = require("mongoose");

const mongoURL = process.env.MONGODB_URI || "mongodb://localhost:27017/recettesDB";

let connectionPromise = null;

function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose.connection);
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(mongoURL)
      .then((connection) => {
        console.log(`MongoDB connecte: ${mongoURL}`);
        return connection;
      })
      .catch((error) => {
        connectionPromise = null;
        console.error("Erreur de connexion MongoDB :", error);
        throw error;
      });
  }

  return connectionPromise;
}

connectDatabase().catch(() => {
  // Le serveur principal remontera l'erreur si la connexion est obligatoire.
});

module.exports = {
  mongoose,
  mongoURL,
  connectDatabase
};
