const User = require('../models/User');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


// CADASTRO DE USUÁRIO

async function cadastrar(req, res) {

  try {

    const { nome, email, senha } = req.body || {};

    if (
      typeof nome !== 'string' ||
      typeof email !== 'string' ||
      typeof senha !== 'string' ||
      !nome.trim() ||
      !email.trim() ||
      !senha
    ) {
      return res.status(400).json({
        mensagem: 'Preencha todos os campos.'
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailValido.test(emailNormalizado) ||
      emailNormalizado.length > 254 ||
      nome.trim().length > 100
    ) {
      return res.status(400).json({
        mensagem: 'Nome ou e-mail inválido.'
      });
    }

    if (
      senha.length < 8 ||
      Buffer.byteLength(senha, 'utf8') > 72
    ) {
      return res.status(400).json({
        mensagem: 'A senha deve ter no mínimo 8 caracteres e no máximo 72 bytes.'
      });
    }

    const usuarioExistente = await User.findOne({
      email: emailNormalizado
    });

    if (usuarioExistente) {
      return res.status(409).json({
        mensagem: 'E-mail já cadastrado.'
      });
    }

    const senhaHash = await bcrypt.hash(senha, 12);

    const novoUsuario = await User.create({
      nome: nome.trim(),
      email: emailNormalizado,
      senha: senhaHash
    });

    return res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso!',
      usuario: {
        id: novoUsuario._id,
        nome: novoUsuario.nome,
        email: novoUsuario.email
      }
    });

  } catch (erro) {

    if (erro.code === 11000) {
      return res.status(409).json({
        mensagem: 'E-mail já cadastrado.'
      });
    }

    console.error(erro.name);

    return res.status(500).json({
      mensagem: 'Erro interno do servidor.'
    });

  }

}


// LOGIN DE USUÁRIO

async function login(req, res) {

  try {

    const { email, senha } = req.body || {};

    if (
      typeof email !== 'string' ||
      typeof senha !== 'string' ||
      !email.trim() ||
      !senha ||
      Buffer.byteLength(senha, 'utf8') > 72
    ) {
      return res.status(400).json({
        mensagem: 'Informe um e-mail e uma senha válidos.'
      });
    }

    const usuario = await User.findOne({
      email: email.trim().toLowerCase()
    }).select('+senha');

    if (!usuario) {
      return res.status(401).json({
        mensagem: 'E-mail ou senha incorretos.'
      });
    }

    const senhaValida = await bcrypt.compare(
      senha,
      usuario.senha
    );

    if (!senhaValida) {
      return res.status(401).json({
        mensagem: 'E-mail ou senha incorretos.'
      });
    }

    const token = jwt.sign(
      {
        sub: usuario._id.toString()
      },
      process.env.JWT_SECRET,
      {
        algorithm: 'HS256',
        expiresIn: process.env.JWT_EXPIRES_IN || '1h'
      }
    );

    return res.status(200).json({
      mensagem: 'Login realizado com sucesso!',
      token,
      usuario: {
        id: usuario._id,
        nome: usuario.nome,
        email: usuario.email
      }
    });

  } catch (erro) {

    console.error(erro.name);

    return res.status(500).json({
      mensagem: 'Erro interno do servidor.'
    });

  }

}

module.exports = {
  cadastrar,
  login
};
