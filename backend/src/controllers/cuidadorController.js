const User = require('../models/User');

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

module.exports = {
    listarCuidadores
};