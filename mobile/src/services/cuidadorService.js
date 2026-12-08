import { requisicao } from './apiService';


export async function listarCuidadores(token) {

    if (!token) {
        throw new Error('Sessão não encontrada.');
    }

    return requisicao('/cuidadores', {
        method: 'GET',
        token
    });
}


export async function removerCuidador(token, cuidadorId) {

    if (!token) {
        throw new Error('Sessão não encontrada.');
    }

    if (
        typeof cuidadorId !== 'string' ||
        !/^[a-f0-9]{24}$/i.test(cuidadorId)
    ) {
        throw new Error('Identificador do cuidador inválido.');
    }

    return requisicao(`/cuidadores/${cuidadorId}`, {
        method: 'DELETE',
        token
    });
}