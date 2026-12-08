const express = require('express');

const autenticar = require('../middlewares/authMiddleware');

const {
    listarCuidadores,
    removerCuidador
} = require('../controllers/cuidadorController');

const router = express.Router();

router.use(autenticar);

router.get('/', listarCuidadores);
router.delete('/:id', removerCuidador);

module.exports = router;