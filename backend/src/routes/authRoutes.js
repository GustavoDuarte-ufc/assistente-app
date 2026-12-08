const express = require('express');

const {
    cadastrar,
    login
} = require('../controllers/authController');

const {
    loginLimiter,
    registerLimiter
} = require('../middlewares/securityMiddleware');

const router = express.Router();

// Cadastro de usuários.

router.post(

    '/register',

    registerLimiter,

    cadastrar

);

// Autenticação de usuários.

router.post(

    '/login',

    loginLimiter,

    login

);

module.exports = router;