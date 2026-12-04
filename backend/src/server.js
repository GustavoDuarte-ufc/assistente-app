require('dotenv').config();
const conviteRoutes = require('./routes/conviteRoutes');
const idosoRoutes = require('./routes/idosoRoutes');
const cuidadorRoutes = require('./routes/cuidadorRoutes');

const express = require('express');
const cors = require('cors');

const conectarBanco = require('./config/database');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.disable('x-powered-by');
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/idosos', idosoRoutes);
app.use('/api/convites', conviteRoutes);
app.use('/api/cuidadores', cuidadorRoutes);
app.use('/api/medicamentos', require('./routes/medicamentoRoutes'));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    mensagem: 'API funcionando!',
    ...(process.env.NODE_ENV === 'test' ? { ambiente: 'agenda_app_test' } : {})
  });
});

const PORT = process.env.NODE_ENV === 'test' ? 3001 : (process.env.PORT || 3000);

async function iniciarServidor() {

  try {

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET não configurado');
    }

    await conectarBanco();
    // Garantir índices antes de aceitar requisições.
    await require('./models/Convite').init();
    await require('./models/User').init();
    await require('./models/Medicamento').init();

    app.listen(PORT, process.env.NODE_ENV === 'test' ? '127.0.0.1' : '0.0.0.0', () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });

  } catch (erro) {

    console.error('Falha ao iniciar:', erro.name);

    process.exit(1);

  }

}

iniciarServidor();
