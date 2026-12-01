const mongoose = require('mongoose');

async function conectarBanco() {

  const teste = process.env.NODE_ENV === 'test';
  if (teste && !process.env.TEST_MONGO_URI) throw new Error('TEST_MONGO_URI obrigatório');
  await mongoose.connect(teste ? process.env.TEST_MONGO_URI : process.env.MONGO_URI, {
    dbName: teste ? 'agenda_app_test' : 'agenda_app'
  });

  console.log('MongoDB conectado com sucesso!');

}

module.exports = conectarBanco;
