const mongoose = require('mongoose');
const crypto = require('node:crypto');

const Relatorio = require('../models/Relatorio');
const Idoso = require('../models/Idoso');
const User = require('../models/User');

const agente = require('../services/aiAgentService');

const {
    validarRelatorio,
    validarClientId,
    validarVersao,
    texto
} = require('../validators/relatorioValidator');

function erro(res, status, mensagem) {

    return res.status(status).json({
        mensagem
    });
}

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

function proteger(funcao) {

    return async (req, res) => {

        try {

            const usuario = req.usuario;

            if (
                !usuario?.idosoId ||
                !['administrador', 'cuidador']
                    .includes(usuario.papel)
            ) {
                return erro(
                    res,
                    403,
                    'Ambiente de cuidado indisponível.'
                );
            }

            if (!await Idoso.exists({
                _id: usuario.idosoId
            })) {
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

            await funcao(req, res, {
                idosoId: usuario.idosoId
            });

        } catch (e) {

            console.error(
                'Falha em relatórios:',
                e.name
            );

            const status = [
                400, 403, 413, 422, 502, 503, 504
            ].includes(e.status)
                ? e.status
                : 500;

            return erro(
                res,
                status,
                status === 500
                    ? 'Erro interno.'
                    : e.message
            );
        }
    };
}

async function vinculoAtivo(req, scope) {

    return User.exists({

        _id: req.usuario._id,

        idosoId: scope.idosoId,

        papel: {
            $in: ['administrador', 'cuidador']
        }
    });
}

exports.processarAudio = proteger(
    async (req, res, scope) => {

        const relatorio = await agente.processarAudio(
            req.file,
            scope.idosoId,
            req.usuario._id
        );

        if (!await vinculoAtivo(req, scope)) {
            return erro(
                res,
                403,
                'Vínculo de cuidado encerrado.'
            );
        }

        return res.json({
            relatorio
        });
    }
);

exports.processarTexto = proteger(
    async (req, res, scope) => {

        let relato;

        try {

            relato = texto(
                req.body?.relato,
                5000,
                'Relato'
            );

        } catch (e) {

            return erro(res, 400, e.message);
        }

        const relatorio = await agente.processarTexto(
            relato,
            scope.idosoId,
            req.usuario._id
        );

        if (!await vinculoAtivo(req, scope)) {
            return erro(
                res,
                403,
                'Vínculo de cuidado encerrado.'
            );
        }

        return res.json({
            relatorio
        });
    }
);

exports.criar = proteger(
    async (req, res, scope) => {

        let dados;
        let clientId;

        try {

            dados = validarRelatorio(req.body);

            clientId = validarClientId(
                req.body.clientId
            );

        } catch (e) {

            return erro(res, 400, e.message);
        }

        const hashCriacao = crypto
            .createHash('sha256')
            .update(JSON.stringify(dados))
            .digest('hex');

        try {

            const relatorio = await Relatorio.create({

                ...dados,
                ...scope,

                clientId,

                criadoPor: req.usuario._id,

                atualizadoPor: req.usuario._id,

                revisadoEm: new Date(),

                hashCriacao
            });

            return res.status(201).json({
                relatorio: publico(relatorio)
            });

        } catch (e) {

            if (e.code !== 11000) {
                throw e;
            }
        }

        const existente = await Relatorio.findOne({

            ...scope,
            clientId

        }).select('+hashCriacao');

        if (
            !existente ||
            String(existente.criadoPor) !==
                String(req.usuario._id) ||
            existente.hashCriacao !== hashCriacao ||
            existente.excluidoEm
        ) {
            return erro(
                res,
                409,
                'Identificador de relatório já utilizado.'
            );
        }

        return res.json({
            relatorio: publico(existente)
        });
    }
);

exports.listar = proteger(
    async (req, res, scope) => {

        const pagina = Number(
            req.query.pagina ?? 1
        );

        if (
            !Number.isSafeInteger(pagina) ||
            pagina < 1 ||
            pagina > 10000
        ) {
            return erro(
                res,
                400,
                'Página inválida.'
            );
        }

        const filtro = {
            ...scope,
            excluidoEm: null
        };

        const limite = 30;

        const [documentos, total] = await Promise.all([

            Relatorio.find(filtro)
                .sort({
                    dataReferencia: -1,
                    createdAt: -1,
                    _id: -1
                })
                .skip((pagina - 1) * limite)
                .limit(limite)
                .lean(),

            Relatorio.countDocuments(filtro)
        ]);

        return res.json({

            idosoId: String(scope.idosoId),

            pagina,

            total,

            relatorios: documentos.map(publico)
        });
    }
);

exports.buscar = proteger(
    async (req, res, scope) => {

        const relatorio = await Relatorio.findOne({

            ...scope,

            _id: req.params.id,

            excluidoEm: null
        });

        if (!relatorio) {
            return erro(
                res,
                404,
                'Relatório não encontrado.'
            );
        }

        return res.json({
            relatorio: publico(relatorio)
        });
    }
);

exports.editar = proteger(
    async (req, res, scope) => {

        let dados;
        let versao;

        try {

            dados = validarRelatorio(req.body);

            versao = validarVersao(
                req.body.versao
            );

        } catch (e) {

            return erro(res, 400, e.message);
        }

        const filtro = {

            ...scope,

            _id: req.params.id,

            excluidoEm: null
        };

        const atual = await Relatorio.findOne(filtro);

        if (!atual) {
            return erro(
                res,
                404,
                'Relatório não encontrado.'
            );
        }

        if (
            String(atual.criadoPor) !==
            String(req.usuario._id)
        ) {
            return erro(
                res,
                403,
                'Você só pode editar seus próprios relatórios.'
            );
        }

        // Preserva a origem e o relato original.
        const {
            source,
            content,
            ...campos
        } = dados;

        const atualizado =
            await Relatorio.findOneAndUpdate(

                {
                    ...filtro,
                    versao,
                    criadoPor: req.usuario._id
                },

                {
                    $set: {

                        ...campos,

                        atualizadoPor: req.usuario._id,

                        revisadoEm: new Date()
                    },

                    $inc: {
                        versao: 1
                    }
                },

                {
                    new: true,
                    runValidators: true
                }
            );

        if (!atualizado) {
            return erro(
                res,
                409,
                'Relatório alterado. Atualize os dados.'
            );
        }

        return res.json({
            relatorio: publico(atualizado)
        });
    }
);

exports.excluir = proteger(
    async (req, res, scope) => {

        if (req.usuario.papel !== 'administrador') {
            return erro(
                res,
                403,
                'Somente o administrador pode excluir relatórios.'
            );
        }

        let versao;

        try {

            versao = validarVersao(
                req.body?.versao
            );

        } catch (e) {

            return erro(res, 400, e.message);
        }

        const filtro = {

            ...scope,

            _id: req.params.id,

            excluidoEm: null
        };

        const excluido =
            await Relatorio.findOneAndUpdate(

                {
                    ...filtro,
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
                    runValidators: true
                }
            );

        if (!excluido) {

            if (!await Relatorio.exists(filtro)) {
                return erro(
                    res,
                    404,
                    'Relatório não encontrado.'
                );
            }

            return erro(
                res,
                409,
                'Relatório alterado. Atualize os dados.'
            );
        }

        return res.json({
            relatorio: publico(excluido)
        });
    }
);