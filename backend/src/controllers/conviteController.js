const crypto = require('crypto');
const mongoose = require('mongoose');

const Convite = require('../models/Convite');
const User = require('../models/User');
const Idoso = require('../models/Idoso');

const {
    registrarVinculacao
} = require('../services/careHistoryIntegration');

function gerarHash(codigo) {
    return crypto
        .createHash('sha256')
        .update(codigo)
        .digest('hex');
}

function erroNegocio(status, mensagem) {
    const erro = new Error(mensagem);

    erro.status = status;

    return erro;
}

// CRIAR CONVITE

async function criarConvite(req, res) {

    try {
        const usuario = req.usuario;

        const { email } = req.body || {};

        if (
            usuario.papel !== 'administrador' ||
            !usuario.idosoId
        ) {
            return res.status(403).json({
                mensagem: 'Apenas administradores podem criar convites.'
            });
        }

        if (
            typeof email !== 'string' ||
            email.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                mensagem: 'Informe um e-mail válido.'
            });
        }

        const emailNormalizado =
            email.trim().toLowerCase();

        if (
            emailNormalizado ===
            usuario.email.toLowerCase()
        ) {
            return res.status(400).json({
                mensagem: 'Você não pode convidar a si mesmo.'
            });
        }

        const convidado = await User.findOne({
            email: emailNormalizado
        });

        if (!convidado) {
            return res.status(404).json({
                mensagem: 'Usuário convidado não encontrado.'
            });
        }

        if (convidado.idosoId) {
            return res.status(409).json({
                mensagem: 'O usuário já possui um vínculo.'
            });
        }

        const agora = new Date();

        // Atualizar convites vencidos.

        await Convite.updateMany(
            {
                idosoId: usuario.idosoId,

                email: emailNormalizado,

                status: 'pendente',

                expiraEm: {
                    $lte: agora
                }
            },
            {
                $set: {
                    status: 'expirado'
                }
            },
            {
                runValidators: true
            }
        );

        const conviteExistente = await Convite.exists({
            idosoId: usuario.idosoId,

            email: emailNormalizado,

            status: 'pendente',

            expiraEm: {
                $gt: agora
            }
        });

        if (conviteExistente) {
            return res.status(409).json({
                mensagem: 'Já existe um convite pendente válido para este usuário.'
            });
        }

        const codigo = crypto
            .randomBytes(32)
            .toString('hex');

        const expiraEm = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        );

        const convite = await Convite.create({
            idosoId: usuario.idosoId,

            email: emailNormalizado,

            tokenHash: gerarHash(codigo),

            criadoPor: usuario._id,

            expiraEm
        });

        return res.status(201).json({
            mensagem: 'Convite criado com sucesso.',

            convite: {
                id: convite._id,

                email: convite.email,

                codigo,

                status: convite.status,

                expiraEm: convite.expiraEm
            }
        });

    } catch (erro) {

        if (
            erro.code === 11000 &&
            erro.keyPattern?.idosoId === 1 &&
            erro.keyPattern?.email === 1 &&
            Object.keys(erro.keyPattern).length === 2
        ) {
            return res.status(409).json({
                mensagem: 'Já existe um convite pendente válido para este usuário.'
            });
        }

        console.error(
            'Erro ao criar convite:',
            erro.name
        );

        return res.status(500).json({
            mensagem: 'Erro interno ao criar convite.'
        });
    }
}

// ACEITAR CONVITE

async function aceitarConvite(req, res) {

    const { codigo } = req.body || {};

    const usuarioId = req.usuario._id;

    if (
        typeof codigo !== 'string' ||
        !/^[a-f0-9]{64}$/.test(codigo)
    ) {
        return res.status(400).json({
            mensagem: 'Código de convite inválido.'
        });
    }

    try {

        let resultado;

        await mongoose.connection.transaction(
            async session => {

                const usuario = await User
                    .findById(usuarioId)
                    .session(session);

                if (!usuario) {
                    throw erroNegocio(
                        401,
                        'Usuário não encontrado.'
                    );
                }

                const convite = await Convite.findOne({
                    tokenHash: gerarHash(codigo),

                    email: usuario.email.toLowerCase()
                }).session(session);

                if (!convite) {
                    throw erroNegocio(
                        404,
                        'Convite não encontrado.'
                    );
                }

                if (convite.status === 'expirado') {
                    throw erroNegocio(
                        410,
                        'Convite expirado.'
                    );
                }

                if (convite.status !== 'pendente') {
                    throw erroNegocio(
                        409,
                        'Convite indisponível.'
                    );
                }

                if (convite.expiraEm <= new Date()) {
                    throw erroNegocio(
                        410,
                        'Convite expirado.'
                    );
                }

                if (usuario.idosoId) {
                    throw erroNegocio(
                        409,
                        'Você já possui um vínculo.'
                    );
                }

                const idoso = await Idoso.findById(
                    convite.idosoId
                ).session(session);

                if (!idoso) {
                    throw erroNegocio(
                        404,
                        'Idoso não encontrado.'
                    );
                }

                const administrador = await User.findOne({
                    _id: convite.criadoPor,

                    idosoId: convite.idosoId,

                    papel: 'administrador'
                }).session(session);

                if (!administrador) {
                    throw erroNegocio(
                        409,
                        'Convite indisponível.'
                    );
                }

                const usuarioAtualizado =
                    await User.findOneAndUpdate(
                        {
                            _id: usuarioId,

                            idosoId: null
                        },
                        {
                            $set: {
                                idosoId: convite.idosoId,

                                papel: 'cuidador'
                            }
                        },
                        {
                            new: true,

                            runValidators: true,

                            session
                        }
                    );

                if (!usuarioAtualizado) {
                    throw erroNegocio(
                        409,
                        'Você já possui um vínculo.'
                    );
                }

                const conviteAtualizado =
                    await Convite.findOneAndUpdate(
                        {
                            _id: convite._id,

                            status: 'pendente',

                            expiraEm: {
                                $gt: new Date()
                            }
                        },
                        {
                            $set: {
                                status: 'aceito',

                                aceitoPor: usuarioId,

                                aceitoEm: new Date()
                            }
                        },
                        {
                            new: true,

                            session
                        }
                    );

                if (!conviteAtualizado) {
                    throw erroNegocio(
                        409,
                        'Convite indisponível.'
                    );
                }

                // Registrar ingresso na equipe.
                // Utiliza o usuário já vinculado ao idoso.

                await registrarVinculacao(
                    usuarioAtualizado,

                    conviteAtualizado._id,

                    session
                );

                resultado = {
                    idosoId: usuarioAtualizado.idosoId,

                    papel: usuarioAtualizado.papel
                };
            }
        );

        return res.status(200).json({
            mensagem: 'Convite aceito com sucesso.',

            ...resultado
        });

    } catch (erro) {

        if (erro.status) {
            return res.status(erro.status).json({
                mensagem: erro.message
            });
        }

        console.error(
            'Erro ao aceitar convite:',
            erro.name
        );

        return res.status(500).json({
            mensagem: 'Erro interno ao aceitar convite.'
        });
    }
}

// LISTAR CONVITES

async function listarConvites(req, res) {

    try {
        const usuario = req.usuario;

        if (
            usuario.papel !== 'administrador' ||
            !usuario.idosoId
        ) {
            return res.status(403).json({
                mensagem: 'Apenas administradores podem consultar convites.'
            });
        }

        const convites = await Convite.find({
            idosoId: usuario.idosoId
        })
            .select(
                '_id email status expiraEm criadoEm createdAt aceitoEm'
            )
            .sort({
                createdAt: -1
            })
            .lean();

        const agora = new Date();

        const convitesFormatados = convites.map(
            convite => {

                let status = convite.status;

                if (
                    status === 'pendente' &&
                    convite.expiraEm <= agora
                ) {
                    status = 'expirado';
                }

                return {
                    id: convite._id,

                    email: convite.email,

                    status,

                    criadoEm: convite.createdAt,

                    expiraEm: convite.expiraEm,

                    aceitoEm: convite.aceitoEm
                };
            }
        );

        const resumo = {
            pendentes: 0,
            aceitos: 0,
            cancelados: 0,
            expirados: 0
        };

        const categorias = {
            pendente: 'pendentes',
            aceito: 'aceitos',
            cancelado: 'cancelados',
            expirado: 'expirados'
        };

        for (const convite of convitesFormatados) {
            resumo[categorias[convite.status]]++;
        }

        return res.status(200).json({
            idosoId: usuario.idosoId.toString(),

            total: convitesFormatados.length,

            resumo,

            convites: convitesFormatados
        });

    } catch (erro) {

        console.error(
            'Erro ao listar convites:',
            erro.name
        );

        return res.status(500).json({
            mensagem: 'Erro interno ao listar convites.'
        });
    }
}

// CANCELAR CONVITE

async function cancelarConvite(req, res) {

    const usuario = req.usuario;

    const { id } = req.params;

    if (
        usuario.papel !== 'administrador' ||
        !usuario.idosoId
    ) {
        return res.status(403).json({
            mensagem: 'Apenas administradores podem cancelar convites.'
        });
    }

    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            mensagem: 'ID do convite inválido.'
        });
    }

    try {

        const convite = await Convite.findOneAndUpdate(
            {
                _id: id,

                idosoId: usuario.idosoId,

                status: 'pendente',

                expiraEm: {
                    $gt: new Date()
                }
            },
            {
                $set: {
                    status: 'cancelado'
                }
            },
            {
                new: true,

                runValidators: true
            }
        );

        if (!convite) {

            const conviteExistente = await Convite.findOne({
                _id: id,

                idosoId: usuario.idosoId
            });

            if (!conviteExistente) {
                return res.status(404).json({
                    mensagem: 'Convite não encontrado.'
                });
            }

            if (conviteExistente.status === 'expirado') {
                return res.status(410).json({
                    mensagem: 'Este convite já expirou.'
                });
            }

            if (conviteExistente.status !== 'pendente') {
                return res.status(409).json({
                    mensagem: 'Este convite não pode ser cancelado.'
                });
            }

            if (conviteExistente.expiraEm <= new Date()) {
                return res.status(410).json({
                    mensagem: 'Este convite já expirou.'
                });
            }

            return res.status(409).json({
                mensagem: 'Convite indisponível.'
            });
        }

        return res.status(200).json({
            mensagem: 'Convite cancelado com sucesso.',

            convite: {
                id: convite._id,

                email: convite.email,

                status: convite.status
            }
        });

    } catch (erro) {

        console.error(
            'Erro ao cancelar convite:',
            erro.name
        );

        return res.status(500).json({
            mensagem: 'Erro interno ao cancelar convite.'
        });
    }
}

module.exports = {
    criarConvite,
    aceitarConvite,
    cancelarConvite,
    listarConvites
};