
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

async function autenticar(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization) {
        return res.status(401).json({
            mensagem: 'Token de autenticação não informado.'
        });
    }

    const partes = authorization.split(' ');

    if (
        partes.length !== 2 ||
        partes[0].toLowerCase() !== 'bearer' ||
        !partes[1]
    ) {
        return res.status(401).json({
            mensagem: 'Formato de autenticação inválido.'
        });
    }

    const token = partes[1];

    let dados;

    try {
        dados = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );

        if (
            typeof dados.sub !== 'string' ||
            !mongoose.isObjectIdOrHexString(dados.sub)
        ) {
            return res.status(401).json({
                mensagem: 'Token inválido.'
            });
        }

    } catch (erro) {

        console.error('Tipo do erro JWT:', erro.name);
        console.error('Mensagem do erro JWT:', erro.message);

        return res.status(401).json({
            mensagem: 'Token inválido ou expirado.'
        });
    }

    try {
        const usuario = await User.findById(dados.sub)
            .select('_id nome email idosoId papel');

        if (!usuario) {
            return res.status(401).json({
                mensagem: 'Usuário não encontrado.'
            });
        }

        req.usuario = usuario;

        return next();

    } catch (erro) {
        console.error('Falha na autenticação:', erro.message);

        return res.status(500).json({
            mensagem: 'Erro interno na autenticação.'
        });
    }
}

module.exports = autenticar;
