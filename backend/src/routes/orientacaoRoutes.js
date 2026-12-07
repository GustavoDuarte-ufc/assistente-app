const express = require('express');

const autenticar = require(
    '../middlewares/authMiddleware'
);

const controller = require(
    '../controllers/orientacaoController'
);

const router = express.Router();

router.use((req, res, next) => {

    res.setHeader(
        'Cache-Control',
        'no-store'
    );

    next();
});

router.use(autenticar);

router.get(
    '/categorias',
    controller.listarCategorias
);

router.get(
    '/conteudos',
    controller.listarConteudos
);

router.get(
    '/conteudos/:id',
    controller.buscarConteudo
);

router.get(
    '/favoritos',
    controller.listarFavoritos
);

router.put(
    '/favoritos/:id',
    controller.definirFavorito
);

router.put(
    '/progresso/:id',
    controller.registrarProgresso
);

router.get(
    '/sincronizacao',
    controller.sincronizar
);

module.exports = router;