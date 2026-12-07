const mongoose = require('mongoose');

const {
    registrarEvento
} = require('./careHistoryService');

const CONFIGURACOES = {

    medicamento: {
        categoria: 'medicamentos',
        nome: 'Medicamento'
    },

    relatorio: {
        categoria: 'relatorios',
        nome: 'Relatório de cuidados'
    },

    contato: {
        categoria: 'contatos',
        nome: 'Contato'
    },

    endereco: {
        categoria: 'contatos',
        nome: 'Endereço'
    }
};

const ACOES = {

    criado: {
        titulo: 'cadastrado',
        descricao: 'Um novo registro foi cadastrado.'
    },

    atualizado: {
        titulo: 'atualizado',
        descricao: 'Um registro existente foi atualizado.'
    },

    excluido: {
        titulo: 'excluído',
        descricao: 'Um registro foi excluído.'
    }
};

async function registrarAlteracao({

    usuario,

    entidadeTipo,

    documento,

    acao,

    session

}) {

    const configuracao =
        CONFIGURACOES[entidadeTipo];

    const configuracaoAcao =
        ACOES[acao];

    if (!configuracao || !configuracaoAcao) {

        throw new Error(
            'Configuração de histórico inválida.'
        );
    }

    if (!documento?._id) {

        throw new Error(
            'Documento do histórico inválido.'
        );
    }

    if (
        String(documento.idosoId) !==
        String(usuario.idosoId)
    ) {

        throw new Error(
            'Ambiente de cuidado incompatível.'
        );
    }

    const versao = documento.versao;

    if (
        !Number.isSafeInteger(versao) ||
        versao < 1
    ) {

        throw new Error(
            'Versão do documento inválida.'
        );
    }

    const chaveEvento = [
        entidadeTipo,
        String(documento._id),
        acao,
        versao
    ].join(':');

    return registrarEvento({

        usuario,

        categoria: configuracao.categoria,

        acao,

        titulo:
            `${configuracao.nome} ${configuracaoAcao.titulo}`,

        descricao:
            configuracaoAcao.descricao,

        entidadeTipo,

        entidadeId: documento._id,

        chaveEvento

    }, {
        session
    });
}

async function registrarMedicamento(
    usuario,
    documento,
    acao,
    session
) {

    return registrarAlteracao({

        usuario,

        documento,

        acao,

        entidadeTipo: 'medicamento',

        session
    });
}

async function registrarRelatorio(
    usuario,
    documento,
    acao,
    session
) {

    return registrarAlteracao({

        usuario,

        documento,

        acao,

        entidadeTipo: 'relatorio',

        session
    });
}

async function registrarContatoEndereco(
    usuario,
    documento,
    acao,
    session
) {

    if (
        !['contato', 'endereco']
            .includes(documento?.tipo)
    ) {

        throw new Error(
            'Tipo de registro inválido.'
        );
    }

    return registrarAlteracao({

        usuario,

        documento,

        acao,

        entidadeTipo: documento.tipo,

        session
    });
}

async function registrarVinculacao(
    usuario,
    conviteId,
    session
) {

    return registrarEvento({

        usuario,

        categoria: 'equipe',

        acao: 'vinculado',

        titulo: 'Novo cuidador vinculado',

        descricao:
            'Um cuidador ingressou na equipe de cuidados.',

        entidadeTipo: 'cuidador',

        entidadeId: usuario._id,

        chaveEvento:
            `cuidador:vinculado:${conviteId}`

    }, {
        session
    });
}

async function registrarRemocao(
    administrador,
    cuidador,
    operacaoId,
    session
) {

    if (
        !mongoose.isObjectIdOrHexString(
            operacaoId
        )
    ) {

        throw new Error(
            'Identificador da operação inválido.'
        );
    }

    return registrarEvento({

        usuario: administrador,

        categoria: 'equipe',

        acao: 'removido',

        titulo: 'Cuidador removido',

        descricao:
            'Um cuidador foi removido da equipe de cuidados.',

        entidadeTipo: 'cuidador',

        entidadeId: cuidador._id,

        chaveEvento:
            `cuidador:removido:${operacaoId}`

    }, {
        session
    });
}

module.exports = {

    registrarMedicamento,

    registrarRelatorio,

    registrarContatoEndereco,

    registrarVinculacao,

    registrarRemocao
};