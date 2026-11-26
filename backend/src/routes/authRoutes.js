const express = require('express');

const {
  cadastrar,
  login
} = require('../controllers/authController');

const router = express.Router();

router.post('/register', cadastrar);

router.post('/login', login);

module.exports = router;
