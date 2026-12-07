require('dotenv').config();

const express = require('express');
const cors = require('cors');

const conectarBanco = require('./config/database');

const authRoutes = require('./routes/authRoutes');
const conviteRoutes = require('./routes/conviteRoutes');
const idosoRoutes = require('./routes/idosoRoutes');
const cuidadorRoutes = require('./routes/cuidadorRoutes');
const medicamentoRoutes = require('./routes/medicamentoRoutes');
const relatorioRoutes = require('./routes/relatorioRoutes');
const contatoEnderecoRoutes = require('./routes/contatoEnderecoRoutes');
const orientacaoRoutes = require('./routes/orientacaoRoutes');
const careHistoryRoutes = require('./routes/careHistoryRoutes');

const app = express();

app.disable('x-powered-by');

app.use(cors());

// Relatórios possuem um limite específico para JSON.
app.use(
    '/api/relatorios',
    express.json({
        limit: '1mb'
    }),
    relatorioRoutes
);

app.use(express.json());

// Autenticação
app.use(
    '/api/auth',
    authRoutes
);

// Ambiente de cuidado
app.use(
    '/api/idosos',
    idosoRoutes
);

// Convites
app.use(
    '/api/convites',
    conviteRoutes
);

// Equipe de cuidadores
app.use(
    '/api/cuidadores',
    cuidadorRoutes
);

// Agenda de medicamentos
app.use(
    '/api/medicamentos',
    medicamentoRoutes
);

// Contatos e endereços
app.use(
    '/api/contatos-enderecos',
    contatoEnderecoRoutes
);

// Central de orientações
app.use(
    '/api/orientacoes',
    orientacaoRoutes
);

// Histórico de cuidados
app.use(
    '/api/historico',
    careHistoryRoutes
);

// Verificação de disponibilidade da API
app.get('/api/health', (req, res) => {

    res.status(200).json({

        status: 'ok',

        mensagem: 'API funcionando!',

        ...(process.env.NODE_ENV === 'test'

            ? {
                ambiente: 'agenda_app_test'
            }

            : {})
    });
});

const PORT = process.env.NODE_ENV === 'test'
    ? 3001
    : (process.env.PORT || 3000);

async function iniciarServidor() {

    try {

        if (!process.env.JWT_SECRET) {

            throw new Error(
                'JWT_SECRET não configurado'
            );
        }

        await conectarBanco();

        // Inicialização dos modelos e índices

        await require('./models/Convite').init();

        await require('./models/User').init();

        await require('./models/Medicamento').init();

        await require('./models/Relatorio').init();

        await require('./models/ContatoEndereco').init();

        // Central de orientações

        await require('./models/OrientacaoCategoria').init();

        await require('./models/OrientacaoFonte').init();

        await require('./models/OrientacaoConteudo').init();

        await require('./models/OrientacaoProgresso').init();

        // Histórico de cuidados

        await require('./models/CareHistory').init();

        // Inicialização do servidor

        app.listen(

            PORT,

            process.env.NODE_ENV === 'test'
                ? '127.0.0.1'
                : '0.0.0.0',

            () => {

                console.log(
                    `Servidor rodando na porta ${PORT}`
                );
            }
        );

    } catch (erro) {

        console.error(
            'Falha ao iniciar:',
            erro.name
        );

        process.exit(1);
    }
}

iniciarServidor();