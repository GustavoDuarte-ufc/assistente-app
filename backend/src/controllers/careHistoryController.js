const {

    listarEventos,

    buscarEvento,

    obterResumo

} = require(
    '../services/careHistoryService'
);

const {

    validarId,

    validarFiltros

} = require(
    '../validators/careHistoryValidator'
);

function tratarErro(res, erro) {

    if (
        [400, 401, 403, 404, 409]
            .includes(erro.status)
    ) {

        return res.status(erro.status).json({

            mensagem: erro.message
        });
    }

    console.error(
        'Erro no histórico de cuidados:',
        erro.name
    );

    return res.status(500).json({

        mensagem:
            'Erro interno ao consultar o histórico de cuidados.'
    });
}

async function listar(req, res) {

    try {

        const filtros = validarFiltros(
            req.query
        );

        const resultado = await listarEventos(

            req.usuario,

            filtros
        );

        return res.status(200).json(
            resultado
        );

    } catch (erro) {

        return tratarErro(res, erro);
    }
}

async function buscarPorId(req, res) {

    try {

        const id = validarId(

            req.params.id,

            'Identificador do evento'
        );

        const evento = await buscarEvento(

            req.usuario,

            id
        );

        return res.status(200).json({

            evento
        });

    } catch (erro) {

        return tratarErro(res, erro);
    }
}

async function resumo(req, res) {

    try {

        const filtros = validarFiltros(
            req.query
        );

        const resultado = await obterResumo(

            req.usuario,

            filtros
        );

        return res.status(200).json(
            resultado
        );

    } catch (erro) {

        return tratarErro(res, erro);
    }
}

module.exports = {

    listar,

    buscarPorId,

    resumo
};