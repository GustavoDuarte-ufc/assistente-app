require('dotenv').config();

const express = require('express');

const conectarBanco = require('./config/database');

// ==========================================
// MIDDLEWARES
// ==========================================

const {
    securityHeaders,
    corsMiddleware,
    apiLimiter,
    noStore
} = require('./middlewares/securityMiddleware');

const {
    notFound,
    errorHandler
} = require('./middlewares/errorMiddleware');

// ==========================================
// ROTAS
// ==========================================

const authRoutes = require('./routes/authRoutes');

const conviteRoutes = require('./routes/conviteRoutes');

const idosoRoutes = require('./routes/idosoRoutes');

const cuidadorRoutes = require('./routes/cuidadorRoutes');

const medicamentoRoutes = require('./routes/medicamentoRoutes');

const relatorioRoutes = require('./routes/relatorioRoutes');

const contatoEnderecoRoutes = require(
    './routes/contatoEnderecoRoutes'
);

const orientacaoRoutes = require(
    './routes/orientacaoRoutes'
);

const careHistoryRoutes = require(
    './routes/careHistoryRoutes'
);

// ==========================================
// CONFIGURAÇÃO DO SERVIDOR
// ==========================================

const app = express();

app.disable('x-powered-by');

// Não confiar em proxies desconhecidos.
// A configuração será revisada na hospedagem.

app.set('trust proxy', false);

// ==========================================
// SEGURANÇA GLOBAL
// ==========================================

app.use(securityHeaders);

app.use('/api', noStore);

app.use(corsMiddleware);

app.use('/api', apiLimiter);

// ==========================================
// RELATÓRIOS
// ==========================================

// Relatórios possuem um limite específico de JSON.
// O upload de áudio continua sendo tratado pelo Multer.

app.use(

    '/api/relatorios',

    express.json({

        limit: '1mb'

    }),

    relatorioRoutes

);

// ==========================================
// CONFIGURAÇÃO DO JSON
// ==========================================

app.use(

    express.json({

        limit: '100kb'

    })

);

// ==========================================
// AUTENTICAÇÃO
// ==========================================

app.use(

    '/api/auth',

    authRoutes

);

// ==========================================
// AMBIENTE DE CUIDADO
// ==========================================

app.use(

    '/api/idosos',

    idosoRoutes

);

// ==========================================
// CONVITES
// ==========================================

app.use(

    '/api/convites',

    conviteRoutes

);

// ==========================================
// EQUIPE DE CUIDADORES
// ==========================================

app.use(

    '/api/cuidadores',

    cuidadorRoutes

);

// ==========================================
// AGENDA DE MEDICAMENTOS
// ==========================================

app.use(

    '/api/medicamentos',

    medicamentoRoutes

);

// ==========================================
// CONTATOS E ENDEREÇOS
// ==========================================

app.use(

    '/api/contatos-enderecos',

    contatoEnderecoRoutes

);

// ==========================================
// CENTRAL DE ORIENTAÇÕES
// ==========================================

app.use(

    '/api/orientacoes',

    orientacaoRoutes

);

// ==========================================
// HISTÓRICO DE CUIDADOS
// ==========================================

app.use(

    '/api/historico',

    careHistoryRoutes

);

// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/api/health', (req, res) => {

    return res.status(200).json({

        status: 'ok',

        mensagem: 'API funcionando!',

        ...(process.env.NODE_ENV === 'test'

            ? {

                ambiente: 'agenda_app_test'

            }

            : {})

    });

});

// ==========================================
// TRATAMENTO DE ERROS
// ==========================================

app.use(notFound);

app.use(errorHandler);

// ==========================================
// CONFIGURAÇÃO DA PORTA
// ==========================================

const PORT = process.env.NODE_ENV === 'test'

    ? 3001

    : (process.env.PORT || 3000);

// ==========================================
// INICIALIZAÇÃO
// ==========================================

async function iniciarServidor() {

    try {

        if (!process.env.JWT_SECRET) {

            throw new Error(

                'JWT_SECRET não configurado'

            );

        }

        await conectarBanco();

        // Inicialização dos modelos e índices.

        await require('./models/Convite').init();

        await require('./models/User').init();

        await require('./models/Medicamento').init();

        await require('./models/Relatorio').init();

        await require('./models/ContatoEndereco').init();

        // Central de orientações.

        await require('./models/OrientacaoCategoria').init();

        await require('./models/OrientacaoFonte').init();

        await require('./models/OrientacaoConteudo').init();

        await require('./models/OrientacaoProgresso').init();

        // Histórico de cuidados.

        await require('./models/CareHistory').init();

        // Inicialização do servidor.

        const servidor = app.listen(

            PORT,

            process.env.NODE_ENV === 'test'

                ? '127.0.0.1'

                : '0.0.0.0',

            () => {

                console.log(

                    `Servidor rodando na porta ${PORT}`

                );

                console.log(

                    'Middlewares de segurança ativos.'

                );

            }

        );

        servidor.on('error', erro => {

            console.error(

                'Falha no servidor HTTP:',

                erro.code || erro.name

            );

            process.exit(1);

        });

    } catch (erro) {

        console.error(

            'Falha ao iniciar:',

            erro.name

        );

        process.exit(1);

    }

}

iniciarServidor();