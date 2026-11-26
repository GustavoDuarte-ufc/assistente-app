const express = require('express');

const autenticar = require('../middlewares/authMiddleware');

const {
    listarCuidadores
} = require('../controllers/cuidadorController');

const router = express.Router();

router.use(autenticar);

router.get('/', listarCuidadores);

module.exports = router;