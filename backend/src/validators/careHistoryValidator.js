const mongoose = require('mongoose');

const CATEGORIAS = [
    'medicamentos',
    'relatorios',
    'contatos',
    'equipe'
];

const ACOES = [
    'criado',
    'atualizado',
    'excluido',
    'administrado',
    'vinculado',
    'removido'
];

function erroValidacao(mensagem) {

    const erro = new Error(mensagem);

    erro.status = 400;

    return erro;
}

function validarId(id, campo = 'Identificador') {

    if (
        typeof id !== 'string' ||
        !mongoose.isObjectIdOrHexString(id)
    ) {
        throw erroValidacao(
            `${campo} inválido.`
        );
    }

    return id;
}

function validarInteiro(
    valor,
    campo,
    padrao,
    minimo,
    maximo
) {

    if (valor === undefined) {
        return padrao;
    }

    if (
        typeof valor !== 'string' ||
        !/^\d+$/.test(valor)
    ) {
        throw erroValidacao(
            `${campo} deve ser um número inteiro.`
        );
    }

    const numero = Number(valor);

    if (
        !Number.isSafeInteger(numero) ||
        numero < minimo ||
        numero > maximo
    ) {
        throw erroValidacao(
            `${campo} deve estar entre ${minimo} e ${maximo}.`
        );
    }

    return numero;
}

function validarData(valor, campo) {

    if (valor === undefined) {
        return undefined;
    }

    if (
        typeof valor !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(valor)
    ) {
        throw erroValidacao(
            `${campo} deve estar no formato AAAA-MM-DD.`
        );
    }

    const data = new Date(
        `${valor}T00:00:00.000Z`
    );

    if (
        Number.isNaN(data.getTime()) ||
        data.toISOString().slice(0, 10) !== valor
    ) {
        throw erroValidacao(
            `${campo} possui uma data inválida.`
        );
    }

    return data;
}

function validarFiltros(query = {}) {

    const pagina = validarInteiro(
        query.pagina,
        'Página',
        1,
        1,
        10000
    );

    const limite = validarInteiro(
        query.limite,
        'Limite',
        20,
        1,
        100
    );

    const filtros = {
        pagina,
        limite
    };

    if (query.categoria !== undefined) {

        if (!CATEGORIAS.includes(query.categoria)) {
            throw erroValidacao(
                'Categoria inválida.'
            );
        }

        filtros.categoria = query.categoria;
    }

    if (query.acao !== undefined) {

        if (!ACOES.includes(query.acao)) {
            throw erroValidacao(
                'Ação inválida.'
            );
        }

        filtros.acao = query.acao;
    }

    if (query.usuarioId !== undefined) {

        filtros.usuarioId = validarId(
            query.usuarioId,
            'Identificador do cuidador'
        );
    }

    const dataInicio = validarData(
        query.dataInicio,
        'Data inicial'
    );

    const dataFim = validarData(
        query.dataFim,
        'Data final'
    );

    if (
        dataInicio &&
        dataFim &&
        dataInicio > dataFim
    ) {
        throw erroValidacao(
            'A data inicial não pode ser posterior à data final.'
        );
    }

    if (dataInicio) {
        filtros.dataInicio = dataInicio;
    }

    if (dataFim) {

        // Limite exclusivo: início do dia seguinte.

        dataFim.setUTCDate(
            dataFim.getUTCDate() + 1
        );

        filtros.dataFimExclusivo = dataFim;
    }

    return filtros;
}

module.exports = {
    CATEGORIAS,
    ACOES,
    validarId,
    validarFiltros
};