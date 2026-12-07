const mongoose = require('mongoose');

const CareHistory = require(
    '../models/CareHistory'
);

const {
    CATEGORIAS
} = require(
    '../validators/careHistoryValidator'
);

function criarErro(status, mensagem) {

    const erro = new Error(mensagem);

    erro.status = status;

    return erro;
}

function validarAmbiente(usuario) {

    if (!usuario?._id) {

        throw criarErro(
            401,
            'Usuário não autenticado.'
        );
    }

    if (
        !usuario.idosoId ||
        !mongoose.isObjectIdOrHexString(
            usuario.idosoId
        )
    ) {

        throw criarErro(
            403,
            'Usuário não vinculado a um ambiente de cuidado.'
        );
    }

    if (
        !['administrador', 'cuidador']
            .includes(usuario.papel)
    ) {

        throw criarErro(
            403,
            'Usuário sem permissão para acessar o histórico.'
        );
    }

    return new mongoose.Types.ObjectId(
        String(usuario.idosoId)
    );
}

function serializar(evento) {

    const dados = typeof evento.toObject === 'function'
        ? evento.toObject()
        : evento;

    const {
        _id,
        chaveEvento,
        __v,
        ...restante
    } = dados;

    return {
        id: String(_id),
        ...restante
    };
}

function construirFiltro(usuario, filtros = {}) {

    const idosoId = validarAmbiente(usuario);

    const filtro = {
        idosoId
    };

    if (filtros.categoria) {
        filtro.categoria = filtros.categoria;
    }

    if (filtros.acao) {
        filtro.acao = filtros.acao;
    }

    if (filtros.usuarioId) {

        filtro.usuarioId =
            new mongoose.Types.ObjectId(
                filtros.usuarioId
            );
    }

    if (
        filtros.dataInicio ||
        filtros.dataFimExclusivo
    ) {

        filtro.ocorridoEm = {};

        if (filtros.dataInicio) {

            filtro.ocorridoEm.$gte =
                filtros.dataInicio;
        }

        if (filtros.dataFimExclusivo) {

            filtro.ocorridoEm.$lt =
                filtros.dataFimExclusivo;
        }
    }

    return filtro;
}

async function registrarEvento({

    usuario,

    categoria,

    acao,

    titulo,

    descricao = '',

    entidadeTipo,

    entidadeId,

    chaveEvento,

    ocorridoEm = new Date()

}, { session } = {}) {

    const idosoId = validarAmbiente(usuario);

    const dados = {

        idosoId,

        usuarioId: usuario._id,

        usuarioNome: usuario.nome,

        categoria,

        acao,

        titulo,

        descricao,

        entidadeTipo,

        entidadeId,

        chaveEvento,

        ocorridoEm
    };

    const evento = new CareHistory(dados);

    await evento.validate();

    try {

        await evento.save(
            session ? { session } : {}
        );

        return serializar(evento);

    } catch (erro) {

        // Em uma transação, o chamador deverá
        // tratar a falha e decidir se deve repetir.

        if (
            erro.code === 11000 &&
            !session
        ) {

            const existente = await CareHistory
                .findOne({
                    idosoId,
                    chaveEvento
                })
                .lean();

            if (existente) {

                const mesmaOperacao =

                    String(existente.usuarioId) ===
                        String(usuario._id) &&

                    String(existente.entidadeId) ===
                        String(entidadeId) &&

                    existente.categoria === categoria &&

                    existente.acao === acao &&

                    existente.entidadeTipo === entidadeTipo;

                if (!mesmaOperacao) {

                    throw criarErro(
                        409,
                        'Conflito na identificação do evento.'
                    );
                }

                return serializar(existente);
            }
        }

        throw erro;
    }
}

async function listarEventos(usuario, filtros) {

    const filtro = construirFiltro(
        usuario,
        filtros
    );

    const pagina = filtros.pagina;

    const limite = filtros.limite;

    const inicio = (pagina - 1) * limite;

    const [eventos, total] = await Promise.all([

        CareHistory.find(filtro)
            .sort({
                ocorridoEm: -1,
                _id: -1
            })
            .skip(inicio)
            .limit(limite)
            .lean(),

        CareHistory.countDocuments(filtro)

    ]);

    return {

        pagina,

        limite,

        total,

        totalPaginas: Math.ceil(
            total / limite
        ),

        possuiMais: pagina * limite < total,

        eventos: eventos.map(serializar)
    };
}

async function buscarEvento(usuario, eventoId) {

    const idosoId = validarAmbiente(usuario);

    const evento = await CareHistory.findOne({

        _id: eventoId,

        idosoId

    }).lean();

    if (!evento) {

        throw criarErro(
            404,
            'Evento não encontrado.'
        );
    }

    return serializar(evento);
}

async function obterResumo(usuario, filtros = {}) {

    const filtro = construirFiltro(
        usuario,
        filtros
    );

    const resultados = await CareHistory.aggregate([

        {
            $match: filtro
        },

        {
            $group: {
                _id: '$categoria',
                quantidade: {
                    $sum: 1
                }
            }
        }

    ]);

    const categorias = Object.fromEntries(

        CATEGORIAS.map(categoria => [
            categoria,
            0
        ])
    );

    for (const resultado of resultados) {

        if (
            Object.prototype.hasOwnProperty.call(
                categorias,
                resultado._id
            )
        ) {

            categorias[resultado._id] =
                resultado.quantidade;
        }
    }

    const total = Object.values(categorias)
        .reduce(
            (soma, quantidade) =>
                soma + quantidade,
            0
        );

    return {

        total,

        categorias
    };
}

module.exports = {

    registrarEvento,

    listarEventos,

    buscarEvento,

    obterResumo
};