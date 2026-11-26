const express = require('express');

const autenticar = require('../middlewares/authMiddleware');

const {
    criarConvite,
    aceitarConvite
} = require('../controllers/conviteController');

const router = express.Router();

router.use(autenticar);

router.post('/', criarConvite);
router.post('/aceitar', aceitarConvite);

module.exports = router;