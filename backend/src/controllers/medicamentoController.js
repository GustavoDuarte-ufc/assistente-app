const mongoose = require('mongoose');

const crypto = require('node:crypto');

const Medicamento = require(
    '../models/Medicamento'
);

const Idoso = require(
    '../models/Idoso'
);

const {
    validar
} = require(
    '../validators/medicamentoValidator'
);

const {
    registrarMedicamento
} = require(
    '../services/careHistoryIntegration'
);

const erro = (
    res,
    status,
    mensagem,
    extra = {}
) => {

    return res.status(status).json({

        mensagem,

        ...extra
    });
};

function publico(documento) {

    const dados = documento.toObject
        ? documento.toObject()
        : documento;

    const {

        _id,

        hashCriacao,

        ...restante

    } = dados;

    return {

        id: String(_id),

        ...restante
    };
}

function proteger(escrita, fn) {

    return async (req, res) => {

        try {

            const usuario = req.usuario;

            if (

                !usuario.idosoId ||

                !['administrador', 'cuidador']
                    .includes(usuario.papel) ||

                (
                    escrita &&
                    usuario.papel !== 'administrador'
                )

            ) {

                return erro(

                    res,

                    403,

                    'Você não possui permissão para realizar esta operação.'
                );
            }

            const ambienteExiste =
                await Idoso.exists({

                    _id: usuario.idosoId
                });

            if (!ambienteExiste) {

                return erro(

                    res,

                    403,

                    'Ambiente de cuidado inválido.'
                );
            }

            if (

                req.params.id &&

                !mongoose.isObjectIdOrHexString(
                    req.params.id
                )

            ) {

                return erro(

                    res,

                    400,

                    'ID inválido.'
                );
            }

            await fn(req, res, {

                idosoId: usuario.idosoId
            });

        } catch (e) {

            console.error(
                'Falha em medicamentos:',
                e.name
            );

            return erro(

                res,

                500,

                'Erro interno.'
            );
        }
    };
}

function entrada(req, res, modo) {

    try {

        return validar(req.body, modo);

    } catch (e) {

        erro(res, 400, e.message);

        return null;
    }
}

// LISTAR MEDICAMENTOS

exports.listar = proteger(

    false,

    async (req, res, scope) => {

        const documentos = await Medicamento
            .find(scope)
            .sort({
                horario: 1,
                _id: 1
            })
            .lean();

        return res.json({

            idosoId: String(scope.idosoId),

            medicamentos: documentos.map(publico)
        });
    }
);

// BUSCAR MEDICAMENTO

exports.buscar = proteger(

    false,

    async (req, res, scope) => {

        const documento =
            await Medicamento.findOne({

                ...scope,

                _id: req.params.id
            });

        if (!documento) {

            return erro(

                res,

                404,

                'Medicamento não encontrado.'
            );
        }

        return res.json({

            medicamento: publico(documento)
        });
    }
);

// CADASTRAR MEDICAMENTO

exports.criar = proteger(

    true,

    async (req, res, scope) => {

        const dados = entrada(
            req,
            res,
            'criar'
        );

        if (!dados) {
            return;
        }

        const hashCriacao = crypto
            .createHash('sha256')
            .update(JSON.stringify(dados))
            .digest('hex');

        let documento;

        try {

            await mongoose.connection.transaction(

                async session => {

                    const medicamento =
                        new Medicamento({

                            ...dados,

                            ...scope,

                            hashCriacao,

                            criadoPor: req.usuario._id,

                            atualizadoPor: req.usuario._id
                        });

                    await medicamento.save({
                        session
                    });

                    await registrarMedicamento(

                        req.usuario,

                        medicamento,

                        'criado',

                        session
                    );

                    documento = medicamento;
                }
            );

            return res.status(201).json({

                medicamento: publico(documento)
            });

        } catch (e) {

            if (e.code !== 11000) {
                throw e;
            }
        }

        // Reenvio de uma operação já processada.

        const existente = await Medicamento
            .findOne({

                ...scope,

                clientId: dados.clientId

            })
            .select('+hashCriacao');

        if (!existente) {

            throw new Error(
                'Registro concorrente indisponível.'
            );
        }

        if (
            existente.hashCriacao !== hashCriacao
        ) {

            return erro(

                res,

                409,

                'clientId já utilizado.',

                {
                    medicamento: publico(existente)
                }
            );
        }

        return res.json({

            medicamento: publico(existente)
        });
    }
);

// ATUALIZAR OU EXCLUIR

function alterar(modo) {

    return proteger(

        true,

        async (req, res, scope) => {

            const dados = entrada(
                req,
                res,
                modo
            );

            if (!dados) {
                return;
            }

            const {

                versao,

                ...campos

            } = dados;

            const filtro = {

                ...scope,

                _id: req.params.id
            };

            const set = {

                ...campos,

                atualizadoPor: req.usuario._id
            };

            if (modo === 'excluir') {

                Object.assign(set, {

                    excluidoEm: new Date(),

                    excluidoPor: req.usuario._id
                });
            }

            let documento = null;

            await mongoose.connection.transaction(

                async session => {

                    documento =
                        await Medicamento.findOneAndUpdate(

                            {

                                ...filtro,

                                versao,

                                excluidoEm: null
                            },

                            {

                                $set: set,

                                $inc: {
                                    versao: 1
                                }
                            },

                            {

                                new: true,

                                runValidators: true,

                                session
                            }
                        );

                    if (!documento) {
                        return;
                    }

                    const acao = modo === 'excluir'
                        ? 'excluido'
                        : 'atualizado';

                    await registrarMedicamento(

                        req.usuario,

                        documento,

                        acao,

                        session
                    );
                }
            );

            if (documento) {

                return res.json({

                    medicamento: publico(documento)
                });
            }

            const atual =
                await Medicamento.findOne(filtro);

            if (!atual) {

                return erro(

                    res,

                    404,

                    'Medicamento não encontrado.'
                );
            }

            return erro(

                res,

                409,

                'Medicamento alterado ou excluído. Revise a versão atual.',

                {

                    medicamento: publico(atual)
                }
            );
        }
    );
}

exports.editar = alterar('editar');

exports.excluir = alterar('excluir');