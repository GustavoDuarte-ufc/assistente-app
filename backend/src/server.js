require('dotenv').config();

const express = require('express');

const cors = require('cors');

const conectarBanco = require(
    './config/database'
);

const authRoutes = require(
    './routes/authRoutes'
);

const conviteRoutes = require(
    './routes/conviteRoutes'
);

const idosoRoutes = require(
    './routes/idosoRoutes'
);

const cuidadorRoutes = require(
    './routes/cuidadorRoutes'
);

const medicamentoRoutes = require(
    './routes/medicamentoRoutes'
);

const relatorioRoutes = require(
    './routes/relatorioRoutes'
);

const contatoEnderecoRoutes = require(
    './routes/contatoEnderecoRoutes'
);

const orientacaoRoutes = require(
    './routes/orientacaoRoutes'
);

<<<<<<< HEAD
const careHistoryRoutes = require(
    './routes/careHistoryRoutes'
);

=======
>>>>>>> origin/develop
const app = express();

app.disable('x-powered-by');

app.use(cors());

app.use(

    '/api/relatorios',

    express.json({
        limit: '1mb'
    }),

    relatorioRoutes
);

app.use(express.json());

app.use(

    '/api/auth',

    authRoutes
);

app.use(

    '/api/idosos',

    idosoRoutes
);

app.use(

    '/api/convites',

    conviteRoutes
);

app.use(

    '/api/cuidadores',

    cuidadorRoutes
);

app.use(

    '/api/medicamentos',

    medicamentoRoutes
);

app.use(

    '/api/contatos-enderecos',

    contatoEnderecoRoutes
);

app.use(
<<<<<<< HEAD

    '/api/orientacoes',

    orientacaoRoutes
);

app.use(

    '/api/historico',

    careHistoryRoutes
);

=======
    '/api/orientacoes',
    orientacaoRoutes
);

>>>>>>> origin/develop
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

<<<<<<< HEAD
        await require(
            './models/Convite'
        ).init();

        await require(
            './models/User'
        ).init();
=======
        await require('./models/Convite').init();
>>>>>>> origin/develop

        await require(
            './models/Medicamento'
        ).init();

        await require(
            './models/Relatorio'
        ).init();

        await require(
            './models/ContatoEndereco'
        ).init();

        await require(
            './models/OrientacaoCategoria'
        ).init();

        await require(
            './models/OrientacaoFonte'
        ).init();

        await require(
            './models/OrientacaoConteudo'
        ).init();

        await require(
            './models/OrientacaoProgresso'
        ).init();

        await require(
            './models/CareHistory'
        ).init();

        await require(
            './models/OrientacaoCategoria'
        ).init();

        await require(
            './models/OrientacaoFonte'
        ).init();

        await require(
            './models/OrientacaoConteudo'
        ).init();

        await require(
            './models/OrientacaoProgresso'
        ).init();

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