import { requisicao } from './apiService';

export async function aceitarConvite(token, codigo) {
    return requisicao('/convites/aceitar', {
        method: 'POST',
        token,
        body: {
            codigo
        }
    });
}