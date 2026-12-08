
const express = require('express');

const autenticar = require(
    '../middlewares/authMiddleware'
);

const controller = require(
    '../controllers/contatoEnderecoController'
);

const router = express.Router();

// Evita armazenamento em caches HTTP.
router.use((req, res, next) => {

    res.set('Cache-Control', 'no-store');

    next();

});

// Todas as rotas exigem autenticação.
router.use(autenticar);

// Sincronização para o SQLite.
router.get(
    '/sincronizacao',
    controller.sincronizar
);

// Cadastrar registro.
router.post(
    '/',
    controller.cadastrar
);

// Listar registros.
router.get(
    '/',
    controller.listar
);

// Buscar registro específico.
router.get(
    '/:id',
    controller.buscarPorId
);

// Atualizar registro.
router.patch(
    '/:id',
    controller.editar
);

// Excluir registro.
router.delete(
    '/:id',
    controller.excluir
);

module.exports = router;
