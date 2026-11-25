
const mongoose = require('mongoose');
const Idoso = require('../models/Idoso');
const User = require('../models/User');

async function cadastrarIdoso(req, res) {
    const {
        nome,
        dataNascimento,
        observacoes = ''
    } = req.body || {};

    const usuarioId = req.usuario._id;

    // Validar os dados recebidos
    if (
        typeof nome !== 'string' ||
        !nome.trim() ||
        nome.trim().length > 150
    ) {
        return res.status(400).json({
            mensagem: 'Informe um nome válido.'
        });
    }

    if (
        typeof dataNascimento !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dataNascimento)
    ) {
        return res.status(400).json({
            mensagem: 'Informe a data no formato AAAA-MM-DD.'
        });
    }

    const nascimento = new Date(
        `${dataNascimento}T00:00:00.000Z`
    );

    if (
        Number.isNaN(nascimento.getTime()) ||
        nascimento.toISOString().slice(0, 10) !== dataNascimento ||
        nascimento > new Date()
    ) {
        return res.status(400).json({
            mensagem: 'Data de nascimento inválida.'
        });
    }

    if (
        typeof observacoes !== 'string' ||
        observacoes.trim().length > 1000
    ) {
        return res.status(400).json({
            mensagem: 'Observações inválidas.'
        });
    }

    // Verificar o vínculo existente
    if (req.usuario.idosoId) {
        return res.status(409).json({
            mensagem: 'Você já está vinculado a um idoso.'
        });
    }

    try {
        let idosoCriado;

        await mongoose.connection.transaction(async (session) => {

            const idoso = new Idoso({
                nome: nome.trim(),
                dataNascimento: nascimento,
                observacoes: observacoes.trim(),
                criadoPor: usuarioId
            });

            await idoso.save({ session });

            const usuarioAtualizado = await User.findOneAndUpdate(
                {
                    _id: usuarioId,
                    idosoId: null
                },
                {
                    $set: {
                        idosoId: idoso._id,
                        papel: 'administrador'
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!usuarioAtualizado) {
                const erro = new Error(
                    'Você já está vinculado a um idoso.'
                );

                erro.codigo = 'VINCULO_EXISTENTE';

                throw erro;
            }

            idosoCriado = idoso;
        });

        return res.status(201).json({
            mensagem: 'Idoso cadastrado com sucesso.',
            idoso: idosoCriado,
            papel: 'administrador'
        });

    } catch (erro) {

        if (erro.codigo === 'VINCULO_EXISTENTE') {
            return res.status(409).json({
                mensagem: erro.message
            });
        }

        if (erro.name === 'ValidationError') {
            return res.status(400).json({
                mensagem: 'Dados do idoso inválidos.'
            });
        }

        console.error('Erro ao cadastrar idoso:', erro.message);

        return res.status(500).json({
            mensagem: 'Erro interno ao cadastrar idoso.'
        });
    }
}

async function consultarMeuIdoso(req, res) {
    try {
        const usuario = req.usuario;

        if (!usuario.idosoId) {
            return res.status(404).json({
                mensagem: 'Você ainda não está vinculado a um idoso.'
            });
        }

        const idoso = await Idoso.findById(usuario.idosoId);

        if (!idoso) {
            return res.status(404).json({
                mensagem: 'Idoso não encontrado.'
            });
        }

        return res.status(200).json({
            idoso: idoso,
            papel: usuario.papel
        });

    } catch (erro) {
        console.error('Erro ao consultar idoso:', erro.message);

        return res.status(500).json({
            mensagem: 'Erro interno ao consultar idoso.'
        });
    }
}

module.exports = {
    cadastrarIdoso,
    consultarMeuIdoso
};
