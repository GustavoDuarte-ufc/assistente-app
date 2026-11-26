import * as SecureStore from 'expo-secure-store';

function gerarChave(usuarioId) {

    if (!/^[a-f0-9]{24}$/i.test(usuarioId ?? '')) {
        throw new Error('Identificador de usuário inválido.');
    }

    return `agenda_app_care_${usuarioId}`;
}

export async function salvarAmbienteLocal(usuarioId, ambiente) {

    const dados = {
        usuarioId,

        idoso: {
            _id: ambiente.idoso._id,
            nome: ambiente.idoso.nome
        },

        papel: ambiente.papel,
        atualizadoEm: Date.now()
    };

    await SecureStore.setItemAsync(
        gerarChave(usuarioId),
        JSON.stringify(dados)
    );
}

export async function recuperarAmbienteLocal(usuarioId) {

    const valor = await SecureStore.getItemAsync(
        gerarChave(usuarioId)
    );

    if (!valor) {
        return null;
    }

    let dados;

    try {
        dados = JSON.parse(valor);
    } catch {
        return null;
    }

    if (
        dados.usuarioId !== usuarioId ||
        !dados.idoso?._id ||
        !['administrador', 'cuidador'].includes(dados.papel)
    ) {
        return null;
    }

    return dados;
}

export async function removerAmbienteLocal(usuarioId) {

    await SecureStore.deleteItemAsync(
        gerarChave(usuarioId)
    );
}