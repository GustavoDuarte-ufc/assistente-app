const express = require('express');

const autenticar = require('../middlewares/authMiddleware');

const {
    criarConvite,
    aceitarConvite,
    listarConvites,
    cancelarConvite
} = require('../controllers/conviteController');

const router = express.Router();

router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});
router.use(autenticar);

router.post('/', criarConvite);
router.post('/aceitar', aceitarConvite);
router.get('/', listarConvites);
router.patch('/:id/cancelar', cancelarConvite);

module.exports = router;