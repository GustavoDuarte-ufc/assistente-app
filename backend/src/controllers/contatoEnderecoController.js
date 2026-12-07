const mongoose = require('mongoose');

const ContatoEndereco = require(
    '../models/ContatoEndereco'
);

const Idoso = require('../models/Idoso');
const User = require('../models/User');

const {
    registrarContatoEndereco
} = require('../services/careHistoryIntegration');

const {
    validarRegistro,
    validarVersao,
    validarTipo
} = require('../validators/contatoEnderecoValidator');

function responderErro(res, status, mensagem) {
    return res.status(status).json({
        mensagem
    });
}

function publico(registro) {
    const objeto = registro.toObject();

    const {
        _id,
        ...dados
    } = objeto;

    return {
        id: String(_id),
        ...dados
    };
}

async function verificarAdministrador(
    usuario,
    idosoId,
    session
) {
    const administrador = await User.exists({
        _id: usuario._id,
        idosoId,
        papel: 'administrador'
    }).session(session);

    if (!administrador) {
        const erro = new Error(
            'Permissão de administrador indisponível.'
        );

        erro.status = 403;

        throw erro;
    }
}

function proteger(funcao, somenteAdmin = false) {

    return async function (req, res) {

        try {
            const usuario = req.usuario;

            if (
                !usuario?.idosoId ||
                !['administrador', 'cuidador']
                    .includes(usuario.papel)
            ) {
                return responderErro(
                    res,
                    403,
                    'Usuário sem vínculo com um ambiente de cuidado.'
                );
            }

            if (
                somenteAdmin &&
                usuario.papel !== 'administrador'
            ) {
                return responderErro(
                    res,
                    403,
                    'Somente o administrador pode realizar esta operação.'
                );
            }

            const idosoId = usuario.idosoId;

            const idosoExiste = await Idoso.exists({
                _id: idosoId
            });

            if (!idosoExiste) {
                return responderErro(
                    res,
                    403,
                    'Ambiente de cuidado indisponível.'
                );
            }

            if (
                req.params.id &&
                !mongoose.isObjectIdOrHexString(
                    req.params.id
                )
            ) {
                return responderErro(
                    res,
                    400,
                    'Identificador inválido.'
                );
            }

            return await funcao(
                req,
                res,
                idosoId
            );

        } catch (erro) {

            if ([400, 403, 409].includes(erro.status)) {
                return responderErro(
                    res,
                    erro.status,
                    erro.message
                );
            }

            if (erro.name === 'ValidationError') {
                return responderErro(
                    res,
                    400,
                    'Dados do registro inválidos.'
                );
            }

            console.error(
                'Erro em contatos e endereços:',
                erro.name
            );

            return responderErro(
                res,
                500,
                'Não foi possível concluir a operação.'
            );
        }
    };
}

// CADASTRAR

const cadastrar = proteger(

    async (req, res, idosoId) => {

        const dados = validarRegistro(req.body);

        let registro;

        await mongoose.connection.transaction(
            async session => {

                await verificarAdministrador(
                    req.usuario,
                    idosoId,
                    session
                );

                registro = new ContatoEndereco({
                    ...dados,

                    idosoId,

                    criadoPor: req.usuario._id,

                    atualizadoPor: req.usuario._id
                });

                await registro.save({
                    session
                });

                await registrarContatoEndereco(
                    req.usuario,
                    registro,
                    'criado',
                    session
                );
            }
        );

        return res.status(201).json({
            registro: publico(registro)
        });
    },

    true
);

// LISTAR

const listar = proteger(

    async (req, res, idosoId) => {

        const filtro = {
            idosoId,
            excluidoEm: null
        };

        if (req.query.tipo !== undefined) {
            filtro.tipo = validarTipo(
                req.query.tipo
            );
        }

        if (req.query.favorito !== undefined) {

            if (
                !['true', 'false'].includes(
                    req.query.favorito
                )
            ) {
                return responderErro(
                    res,
                    400,
                    'Filtro favorito inválido.'
                );
            }

            filtro.favorito =
                req.query.favorito === 'true';
        }

        const registros = await ContatoEndereco
            .find(filtro)
            .sort({
                favorito: -1,
                nome: 1,
                _id: 1
            });

        return res.status(200).json({
            idosoId: String(idosoId),

            total: registros.length,

            registros: registros.map(publico)
        });
    }
);

// BUSCAR POR ID

const buscarPorId = proteger(

    async (req, res, idosoId) => {

        const registro = await ContatoEndereco.findOne({
            _id: req.params.id,

            idosoId,

            excluidoEm: null
        });

        if (!registro) {
            return responderErro(
                res,
                404,
                'Registro não encontrado.'
            );
        }

        return res.status(200).json({
            registro: publico(registro)
        });
    }
);

// EDITAR

const editar = proteger(

    async (req, res, idosoId) => {

        const versao = validarVersao(
            req.body?.versao
        );

        const atual = await ContatoEndereco.findOne({
            _id: req.params.id,

            idosoId,

            excluidoEm: null
        });

        if (!atual) {
            return responderErro(
                res,
                404,
                'Registro não encontrado.'
            );
        }

        if (atual.versao !== versao) {
            return responderErro(
                res,
                409,
                'O registro foi alterado. Atualize os dados e tente novamente.'
            );
        }

        if (
            req.body.tipo !== undefined &&
            req.body.tipo !== atual.tipo
        ) {
            return responderErro(
                res,
                400,
                'Não é permitido modificar o tipo do registro.'
            );
        }

        const dados = validarRegistro({
            ...atual.toObject(),

            ...req.body,

            tipo: atual.tipo
        });

        const {
            tipo,
            ...alteracoes
        } = dados;

        let registro = null;

        await mongoose.connection.transaction(
            async session => {

                await verificarAdministrador(
                    req.usuario,
                    idosoId,
                    session
                );

                registro = await ContatoEndereco
                    .findOneAndUpdate(
                        {
                            _id: req.params.id,

                            idosoId,

                            excluidoEm: null,

                            versao
                        },
                        {
                            $set: {
                                ...alteracoes,

                                atualizadoPor: req.usuario._id
                            },

                            $inc: {
                                versao: 1
                            }
                        },
                        {
                            new: true,

                            runValidators: false,

                            session
                        }
                    );

                if (!registro) {
                    return;
                }

                await registrarContatoEndereco(
                    req.usuario,
                    registro,
                    'atualizado',
                    session
                );
            }
        );

        if (!registro) {
            return responderErro(
                res,
                409,
                'O registro foi modificado durante a operação.'
            );
        }

        return res.status(200).json({
            registro: publico(registro)
        });
    },

    true
);

// EXCLUIR

const excluir = proteger(

    async (req, res, idosoId) => {

        const versao = validarVersao(
            req.body?.versao
        );

        let registro = null;

        await mongoose.connection.transaction(
            async session => {

                await verificarAdministrador(
                    req.usuario,
                    idosoId,
                    session
                );

                registro = await ContatoEndereco
                    .findOneAndUpdate(
                        {
                            _id: req.params.id,

                            idosoId,

                            excluidoEm: null,

                            versao
                        },
                        {
                            $set: {
                                excluidoEm: new Date(),

                                excluidoPor: req.usuario._id,

                                atualizadoPor: req.usuario._id
                            },

                            $inc: {
                                versao: 1
                            }
                        },
                        {
                            new: true,

                            session
                        }
                    );

                if (!registro) {
                    return;
                }

                await registrarContatoEndereco(
                    req.usuario,
                    registro,
                    'excluido',
                    session
                );
            }
        );

        if (!registro) {

            const existe = await ContatoEndereco.exists({
                _id: req.params.id,

                idosoId,

                excluidoEm: null
            });

            if (!existe) {
                return responderErro(
                    res,
                    404,
                    'Registro não encontrado.'
                );
            }

            return responderErro(
                res,
                409,
                'O registro foi alterado. Atualize os dados.'
            );
        }

        return res.status(200).json({
            mensagem: 'Registro excluído com sucesso.',

            registro: publico(registro)
        });
    },

    true
);

// SINCRONIZAÇÃO OFFLINE

const sincronizar = proteger(

    async (req, res, idosoId) => {

        const registros = await ContatoEndereco
            .find({
                idosoId
            })
            .sort({
                updatedAt: 1,
                _id: 1
            });

        return res.status(200).json({
            idosoId: String(idosoId),

            sincronizadoEm: new Date().toISOString(),

            total: registros.length,

            registros: registros.map(publico)
        });
    }
);

module.exports = {
    cadastrar,
    listar,
    buscarPorId,
    editar,
    excluir,
    sincronizar
};