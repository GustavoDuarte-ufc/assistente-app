import { requisicao } from './apiService';

export async function cadastrarIdoso(token, dados) {
    return requisicao('/idosos', {
        method: 'POST',
        token,
        body: dados
    });
}

export async function consultarMeuIdoso(token) {
    return requisicao('/idosos/meu', {
        method: 'GET',
        token
    });
}