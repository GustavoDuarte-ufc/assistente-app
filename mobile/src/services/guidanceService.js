import { requisicao } from './apiService';

const BASE = '/orientacoes';

export async function listarCategorias(token) {

    const resultado = await requisicao(
        `${BASE}/categorias`,
        { token }
    );

    return resultado.categorias;
}

export async function listarConteudos(
    token,
    filtros = {}
) {

    const parametros = Object.entries(filtros)
        .filter(([, valor]) =>
            valor !== undefined &&
            valor !== null &&
            valor !== ''
        )
        .map(([chave, valor]) =>
            `${encodeURIComponent(chave)}=${encodeURIComponent(valor)}`
        )
        .join('&');

    return requisicao(
        `${BASE}/conteudos${parametros ? `?${parametros}` : ''}`,
        { token }
    );
}

export async function buscarConteudo(token, id) {

    const resultado = await requisicao(
        `${BASE}/conteudos/${encodeURIComponent(id)}`,
        { token }
    );

    return resultado.conteudo;
}

export async function listarFavoritos(token) {

    const resultado = await requisicao(
        `${BASE}/favoritos`,
        { token }
    );

    return resultado.conteudos;
}

export async function definirFavorito(
    token,
    id,
    favorito
) {

    const resultado = await requisicao(
        `${BASE}/favoritos/${encodeURIComponent(id)}`,
        {
            method: 'PUT',
            token,
            body: { favorito }
        }
    );

    return resultado.progresso;
}

export async function registrarProgresso(
    token,
    id,
    progressoPercentual
) {

    const resultado = await requisicao(
        `${BASE}/progresso/${encodeURIComponent(id)}`,
        {
            method: 'PUT',
            token,
            body: { progressoPercentual }
        }
    );

    return resultado.progresso;
}

export async function sincronizarOrientacoes(token) {

    return requisicao(
        `${BASE}/sincronizacao`,
        { token }
    );
}