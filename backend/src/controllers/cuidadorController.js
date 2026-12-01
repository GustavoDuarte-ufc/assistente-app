
const User = require('../models/User');
const mongoose = require('mongoose');
const Convite = require('../models/Convite');

async function listarCuidadores(req, res) {
    try {
        const usuario = req.usuario;

        if (!usuario.idosoId) {
            return res.status(403).json({
                mensagem: 'Você ainda não está vinculado a um idoso.'
            });
        }

        if (!['administrador', 'cuidador'].includes(usuario.papel)) {
            return res.status(403).json({
                mensagem: 'Você não possui permissão para consultar a equipe.'
            });
        }

        const cuidadores = await User.find({
            idosoId: usuario.idosoId,
            papel: {
                $in: ['administrador', 'cuidador']
            }
        })
            .select('_id nome papel')
            .sort({ papel: 1, nome: 1 })
            .lean();

        const totalAdministradores = cuidadores.filter(
            cuidador => cuidador.papel === 'administrador'
        ).length;

        const totalCuidadores = cuidadores.filter(
            cuidador => cuidador.papel === 'cuidador'
        ).length;

        return res.status(200).json({
            idosoId: usuario.idosoId,

            total: cuidadores.length,

            resumo: {
                administradores: totalAdministradores,
                cuidadores: totalCuidadores
            },

            cuidadores: cuidadores.map(cuidador => ({
                id: cuidador._id,
                nome: cuidador.nome,
                papel: cuidador.papel,
                souEu: cuidador._id.equals(usuario._id)
            }))
        });

    } catch (erro) {
        console.error(
            'Erro ao listar cuidadores:',
            erro.name
        );

        return res.status(500).json({
            mensagem: 'Erro interno ao listar cuidadores.'
        });
    }
}

async function removerCuidador(req, res) {
    const usuario = req.usuario;
    const { id } = req.params;

    if (
        usuario.papel !== 'administrador' ||
        !usuario.idosoId
    ) {
        return res.status(403).json({
            mensagem: 'Apenas administradores podem remover cuidadores.'
        });
    }

    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            mensagem: 'ID do cuidador inválido.'
        });
    }

    if (usuario._id.equals(id)) {
        return res.status(403).json({
            mensagem: 'O administrador não pode remover a si mesmo.'
        });
    }

    try {
        let cuidadorRemovido;

        await mongoose.connection.transaction(async (session) => {

            const cuidador = await User.findOneAndUpdate(
                {
                    _id: id,
                    idosoId: usuario.idosoId,
                    papel: 'cuidador'
                },
                {
                    $set: {
                        idosoId: null,
                        papel: null
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!cuidador) {
                const erro = new Error(
                    'Cuidador não encontrado na equipe.'
                );

                erro.codigo = 'CUIDADOR_NAO_ENCONTRADO';

                throw erro;
            }

            const agora = new Date();

            const filtroConvites = {
                idosoId: usuario.idosoId,
                email: cuidador.email.trim().toLowerCase(),
                status: 'pendente'
            };

            // Atualizar convites vencidos para expirado
            await Convite.updateMany(
                {
                    ...filtroConvites,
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
                    session,
                    runValidators: true
                }
            );

            // Cancelar somente convites ainda válidos
            await Convite.updateMany(
                {
                    ...filtroConvites,
                    expiraEm: {
                        $gt: agora
                    }
                },
                {
                    $set: {
                        status: 'cancelado'
                    }
                },
                {
                    session,
                    runValidators: true
                }
            );

            cuidadorRemovido = {
                id: cuidador._id,
                nome: cuidador.nome
            };
        });

        return res.status(200).json({
            mensagem: 'Cuidador removido com sucesso.',
            cuidador: cuidadorRemovido
        });

    } catch (erro) {

        if (erro.codigo === 'CUIDADOR_NAO_ENCONTRADO') {
            return res.status(404).json({
                mensagem: erro.message
            });
        }

        console.error(
            'Erro ao remover cuidador:',
            erro.name
        );

        return res.status(500).json({
            mensagem: 'Erro interno ao remover cuidador.'
        });
    }
}

module.exports = {
    listarCuidadores,
    removerCuidador
};
