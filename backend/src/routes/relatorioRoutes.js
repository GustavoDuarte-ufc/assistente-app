const express = require('express');
const multer = require('multer');

const autenticar = require(
    '../middlewares/authMiddleware'
);

const controller = require(
    '../controllers/relatorioController'
);

const router = express.Router();

const upload = multer({

    storage: multer.memoryStorage(),

    limits: {

        fileSize: 20 * 1024 * 1024,

        files: 1,

        fields: 0,

        parts: 1
    }
});

router.use((req, res, next) => {

    res.set('Cache-Control', 'no-store');

    next();
});

router.use(autenticar);

function verificarVinculo(req, res, next) {

    if (
        !req.usuario?.idosoId ||
        !['administrador', 'cuidador']
            .includes(req.usuario.papel)
    ) {
        return res.status(403).json({
            mensagem: 'Ambiente de cuidado indisponível.'
        });
    }

    next();
}

router.use(verificarVinculo);

function receberAudio(req, res, next) {

    upload.single('file')(req, res, erro => {

        if (!erro) {
            return next();
        }

        if (erro.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({
                mensagem: 'O áudio ultrapassa o limite de 20 MB.'
            });
        }

        return res.status(400).json({
            mensagem: 'Arquivo de áudio inválido.'
        });
    });
}

router.post(
    '/audio',
    receberAudio,
    controller.processarAudio
);

router.post(
    '/texto',
    controller.processarTexto
);

router.post(
    '/',
    controller.criar
);

router.get(
    '/',
    controller.listar
);

router.get(
    '/:id',
    controller.buscar
);

router.patch(
    '/:id',
    controller.editar
);

router.delete(
    '/:id',
    controller.excluir
);

module.exports = router;