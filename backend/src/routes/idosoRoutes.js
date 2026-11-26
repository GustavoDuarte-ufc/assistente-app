
const express = require('express');

const autenticar = require('../middlewares/authMiddleware');

const {
    cadastrarIdoso,
    consultarMeuIdoso
} = require('../controllers/idosoController');

const router = express.Router();

router.use(autenticar);

router.post('/', cadastrarIdoso);

router.get('/meu', consultarMeuIdoso);

module.exports = router;
