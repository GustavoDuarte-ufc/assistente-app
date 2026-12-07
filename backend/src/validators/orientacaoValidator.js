const mongoose = require('mongoose');

const TIPOS = [
    'artigo',
    'video',
    'ilustrado',
    'curso'
];

function erroValidacao(mensagem) {

    const erro = new Error(mensagem);

    erro.status = 400;

    throw erro;
}

function validarId(id) {

    if (
        typeof id !== 'string' ||
        !mongoose.isObjectIdOrHexString(id)
    ) {
        erroValidacao('Identificador inválido.');
    }

    return id;
}

function validarInteiro(valor, padrao, minimo, maximo) {

    if (valor === undefined) {
        return padrao;
    }

    if (
        typeof valor !== 'string' ||
        !/^\d+$/.test(valor)
    ) {
        erroValidacao('Parâmetro numérico inválido.');
    }

    const numero = Number(valor);

    if (
        !Number.isSafeInteger(numero) ||
        numero < minimo ||
        numero > maximo
    ) {
        erroValidacao('Parâmetro fora do limite permitido.');
    }

    return numero;
}

function validarFiltros(query = {}) {

    const filtros = {
        pagina: validarInteiro(
            query.pagina,
            1,
            1,
            10000
        ),

        limite: validarInteiro(
            query.limite,
            20,
            1,
            100
        )
    };

    if (query.categoria !== undefined) {

        if (
            typeof query.categoria !== 'string' ||
            !/^[a-z0-9-]{1,100}$/.test(query.categoria)
        ) {
            erroValidacao('Categoria inválida.');
        }

        filtros.categoria = query.categoria;
    }

    if (query.tipo !== undefined) {

        if (!TIPOS.includes(query.tipo)) {
            erroValidacao('Tipo de conteúdo inválido.');
        }

        filtros.tipo = query.tipo;
    }

    if (query.busca !== undefined) {

        if (
            typeof query.busca !== 'string' ||
            query.busca.length > 100
        ) {
            erroValidacao('Pesquisa inválida.');
        }

        filtros.busca = query.busca.trim();
    }

    if (query.destaque !== undefined) {

        if (
            !['true', 'false'].includes(query.destaque)
        ) {
            erroValidacao('Filtro de destaque inválido.');
        }

        filtros.destaque = query.destaque === 'true';
    }

    return filtros;
}

function validarFavorito(body) {

    if (
        !body ||
        typeof body.favorito !== 'boolean'
    ) {
        erroValidacao(
            'O campo favorito deve ser verdadeiro ou falso.'
        );
    }

    return body.favorito;
}

function validarProgresso(body) {

    if (
        !body ||
        !Number.isInteger(body.progressoPercentual) ||
        body.progressoPercentual < 0 ||
        body.progressoPercentual > 100
    ) {
        erroValidacao(
            'O progresso deve ser um inteiro entre 0 e 100.'
        );
    }

    return body.progressoPercentual;
}

module.exports = {
    validarId,
    validarFiltros,
    validarFavorito,
    validarProgresso
};