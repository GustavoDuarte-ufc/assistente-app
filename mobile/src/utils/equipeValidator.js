function objetoValido(valor) {
    return (
        valor !== null &&
        typeof valor === 'object' &&
        !Array.isArray(valor)
    );
}

function objectIdValido(valor) {
    return (
        typeof valor === 'string' &&
        /^[a-f0-9]{24}$/i.test(valor)
    );
}

function inteiroNaoNegativo(valor) {
    return (
        Number.isSafeInteger(valor) &&
        valor >= 0
    );
}

function rejeitarResposta() {
    throw new Error(
        'Não foi possível confirmar os dados da equipe.'
    );
}

export function validarEquipe(
    dados,
    idosoIdEsperado,
    usuarioIdEsperado
) {

    // 1. Validar identificadores esperados.

    if (
        !objectIdValido(idosoIdEsperado) ||
        !objectIdValido(usuarioIdEsperado)
    ) {
        rejeitarResposta();
    }

    // 2. Validar estrutura principal.

    if (
        !objetoValido(dados) ||
        !objectIdValido(dados.idosoId) ||
        dados.idosoId !== idosoIdEsperado ||
        !inteiroNaoNegativo(dados.total) ||
        !objetoValido(dados.resumo) ||
        !Array.isArray(dados.cuidadores)
    ) {
        rejeitarResposta();
    }

    // 3. Validar resumo.

    if (
        dados.resumo.administradores !== 1 ||
        !inteiroNaoNegativo(dados.resumo.cuidadores)
    ) {
        rejeitarResposta();
    }

    // 4. Validar quantidades.

    if (
        dados.total !== dados.cuidadores.length ||
        dados.total !==
            dados.resumo.administradores +
            dados.resumo.cuidadores
    ) {
        rejeitarResposta();
    }

    // 5. Preparar controles.

    const identificadores = new Set();

    let administradores = 0;
    let cuidadores = 0;
    let usuariosIdentificados = 0;

    // 6. Validar individualmente os membros.

    for (const membro of dados.cuidadores) {

        if (
            !objetoValido(membro) ||
            !objectIdValido(membro.id) ||
            typeof membro.nome !== 'string' ||
            membro.nome.trim().length === 0 ||
            !['administrador', 'cuidador'].includes(
                membro.papel
            ) ||
            typeof membro.souEu !== 'boolean'
        ) {
            rejeitarResposta();
        }

        // 7. Verificar identificadores duplicados.

        const identificador = membro.id.toLowerCase();

        if (identificadores.has(identificador)) {
            rejeitarResposta();
        }

        identificadores.add(identificador);

        // 8. Contabilizar os papéis.

        if (membro.papel === 'administrador') {
            administradores++;
        } else {
            cuidadores++;
        }

        // 9. Verificar identidade do usuário.

        const usuarioAtual =
            membro.id === usuarioIdEsperado;

        if (membro.souEu !== usuarioAtual) {
            rejeitarResposta();
        }

        if (membro.souEu) {
            usuariosIdentificados++;
        }

    }

    // 10. Verificar consistência final.

    if (
        administradores !== dados.resumo.administradores ||
        cuidadores !== dados.resumo.cuidadores ||
        usuariosIdentificados !== 1
    ) {
        rejeitarResposta();
    }

    return dados;
}

export function validarRespostaRemocao(
    dados,
    cuidadorIdEsperado
) {

    // 1. Validar o identificador solicitado.

    if (!objectIdValido(cuidadorIdEsperado)) {

        throw new Error(
            'Não foi possível confirmar a remoção do cuidador.'
        );

    }

    // 2. Validar a estrutura da resposta.

    if (
        !objetoValido(dados) ||
        typeof dados.mensagem !== 'string' ||
        dados.mensagem.trim().length === 0 ||
        !objetoValido(dados.cuidador)
    ) {

        throw new Error(
            'Não foi possível confirmar a remoção do cuidador.'
        );

    }

    // 3. Validar os dados do cuidador removido.

    if (
        !objectIdValido(dados.cuidador.id) ||
        dados.cuidador.id !== cuidadorIdEsperado ||
        typeof dados.cuidador.nome !== 'string' ||
        dados.cuidador.nome.trim().length === 0
    ) {

        throw new Error(
            'Não foi possível confirmar a remoção do cuidador.'
        );

    }

    // 4. Retornar a resposta validada.

    return dados;

}

export function confirmarAusenciaCuidador(
    equipe,
    cuidadorId
) {

    if (
        !objectIdValido(cuidadorId) ||
        !objetoValido(equipe) ||
        !Array.isArray(equipe.cuidadores)
    ) {

        throw new Error(
            'Não foi possível verificar a remoção do cuidador.'
        );

    }

    const cuidadorPresente = equipe.cuidadores.some(
        membro => {

            if (
                !objetoValido(membro) ||
                !objectIdValido(membro.id)
            ) {

                throw new Error(
                    'Não foi possível verificar a remoção do cuidador.'
                );

            }

            return (
                membro.id.toLowerCase() ===
                cuidadorId.toLowerCase()
            );

        }
    );

    return !cuidadorPresente;

}

export function validarPermissaoEquipe(
    equipe,
    administradorEsperado
) {

    // 1. Validar os argumentos.

    if (
        !objetoValido(equipe) ||
        !Array.isArray(equipe.cuidadores) ||
        typeof administradorEsperado !== 'boolean'
    ) {

        throw new Error(
            'Não foi possível confirmar as permissões da equipe.'
        );

    }


    // 2. Identificar o usuário autenticado.

    const usuariosIdentificados = equipe.cuidadores.filter(
        membro => membro?.souEu === true
    );

    if (usuariosIdentificados.length !== 1) {

        throw new Error(
            'Não foi possível confirmar as permissões da equipe.'
        );

    }

    const usuarioAtual = usuariosIdentificados[0];


    // 3. Validar o papel informado.

    if (
        !['administrador', 'cuidador'].includes(
            usuarioAtual.papel
        )
    ) {

        throw new Error(
            'Não foi possível confirmar as permissões da equipe.'
        );

    }


    // 4. Comparar as permissões.

    const administradorServidor =
        usuarioAtual.papel === 'administrador';

    if (
        administradorServidor !== administradorEsperado
    ) {

        throw new Error(
            'As permissões da equipe estão inconsistentes.'
        );

    }


    // 5. Retornar a equipe validada.

    return equipe;

}