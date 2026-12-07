const express = require('express');

const autenticar = require(
    '../middlewares/authMiddleware'
);

const controller = require(
    '../controllers/careHistoryController'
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
    '/',
    controller.listar
);

router.get(
    '/resumo',
    controller.resumo
);

router.get(
    '/:id',
    controller.buscarPorId
);

module.exports = router;