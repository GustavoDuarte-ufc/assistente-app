
import { requisicao } from './apiService';

// Criar um novo convite
export async function criarConvite(token, email) {
    return requisicao('/convites', {
        method: 'POST',
        token,
        body: {
            email: email.trim().toLowerCase()
        }
    });
}

// Consultar os convites do ambiente de cuidado
export async function listarConvites(token) {
    return requisicao('/convites', {
        method: 'GET',
        token
    });
}

// Aceitar um convite
export async function aceitarConvite(token, codigo) {
    return requisicao('/convites/aceitar', {
        method: 'POST',
        token,
        body: {
            codigo
        }
    });
}

// Cancelar um convite pendente
export async function cancelarConvite(token, conviteId) {
    return requisicao(`/convites/${conviteId}/cancelar`, {
        method: 'PATCH',
        token
    });
}
