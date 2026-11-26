const mongoose = require('mongoose');

async function conectarBanco() {

  await mongoose.connect(process.env.MONGO_URI, {
    dbName: 'agenda_app'
  });

  console.log('MongoDB conectado com sucesso!');

}

module.exports = conectarBanco;
