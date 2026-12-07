const helmet = require('helmet');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');

const producao = process.env.NODE_ENV === 'production';
const teste = process.env.NODE_ENV === 'test';

const origensPermitidas = new Set(
    (process.env.CORS_ALLOWED_ORIGINS || '')
        .split(',')
        .map(origem => origem.trim())
        .filter(Boolean)
);

// ==========================================
// CABEÇALHOS HTTP
// ==========================================

const securityHeaders = helmet({

    strictTransportSecurity: producao
        ? {
            maxAge: 31536000,
            includeSubDomains: false,
            preload: false
        }
        : false,

    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'none'"],
            frameAncestors: ["'none'"],
            baseUri: ["'none'"],
            formAction: ["'none'"]
        }
    },

    crossOriginResourcePolicy: {
        policy: 'same-origin'
    },

    referrerPolicy: {
        policy: 'no-referrer'
    }

});

// ==========================================
// CORS
// ==========================================

function origemDesenvolvimento(origem) {

    try {

        const url = new URL(origem);

        return (
            ['http:', 'https:'].includes(url.protocol) &&
            ['localhost', '127.0.0.1'].includes(url.hostname)
        );

    } catch {

        return false;

    }
}

const corsMiddleware = cors({

    origin(origem, callback) {

        // Compatibilidade com aplicativos mobile nativos.

        if (!origem) {
            return callback(null, true);
        }

        if (origensPermitidas.has(origem)) {
            return callback(null, true);
        }

        if (
            !producao &&
            origemDesenvolvimento(origem)
        ) {
            return callback(null, true);
        }

        const erro = new Error(
            'Origem não autorizada.'
        );

        erro.status = 403;

        return callback(erro);

    },

    methods: [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS'
    ],

    allowedHeaders: [
        'Content-Type',
        'Authorization'
    ],

    credentials: false,

    maxAge: 600

});

// ==========================================
// RATE LIMITING
// ==========================================

function criarLimitador({
    janela,
    limite,
    mensagem,
    keyGenerator
}) {

    return rateLimit({

        windowMs: janela,

        limit: limite,

        standardHeaders: 'draft-7',

        legacyHeaders: false,

        skip: () => teste,

        ...(keyGenerator
            ? { keyGenerator }
            : {}),

        handler(req, res) {

            return res.status(429).json({
                mensagem
            });

        }

    });

}

// ==========================================
// LIMITADOR GERAL
// ==========================================

const apiLimiter = criarLimitador({

    janela: 60 * 1000,

    limite: 180,

    mensagem:
        'Muitas requisições. Aguarde um momento e tente novamente.'

});

// ==========================================
// LIMITADOR DE LOGIN
// ==========================================

const loginLimiter = criarLimitador({

    janela: 15 * 60 * 1000,

    limite: 15,

    mensagem:
        'Muitas tentativas de login. Tente novamente mais tarde.'

});

// ==========================================
// LIMITADOR DE CADASTRO
// ==========================================

const registerLimiter = criarLimitador({

    janela: 60 * 60 * 1000,

    limite: 10,

    mensagem:
        'Limite de cadastros atingido. Tente novamente mais tarde.'

});

// ==========================================
// LIMITADOR DE INTELIGÊNCIA ARTIFICIAL
// ==========================================

const aiLimiter = criarLimitador({

    janela: 60 * 1000,

    limite: 5,

    keyGenerator: req => String(req.usuario._id),

    mensagem:
        'Limite de processamento atingido. Aguarde e tente novamente.'

});

// ==========================================
// PROTEÇÃO DE CACHE
// ==========================================

function noStore(req, res, next) {

    res.setHeader(
        'Cache-Control',
        'no-store'
    );

    next();

}

module.exports = {

    securityHeaders,

    corsMiddleware,

    apiLimiter,

    loginLimiter,

    registerLimiter,

    aiLimiter,

    noStore

};