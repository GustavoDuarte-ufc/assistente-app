
export function normalizarEmail(email) {

    if (typeof email !== 'string') {
        return '';
    }

    return email.trim().toLowerCase();
}

export function validarEmailConvite(email, emailAdministrador) {

    const emailNormalizado = normalizarEmail(email);

    if (!emailNormalizado) {
        throw new Error('Informe o e-mail do cuidador.');
    }

    if (
        emailNormalizado.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)
    ) {
        throw new Error('Informe um e-mail válido.');
    }

    if (
        emailNormalizado === normalizarEmail(emailAdministrador)
    ) {
        throw new Error('Você não pode convidar a si mesmo.');
    }

    return emailNormalizado;
}

export function validarRespostaCriacao(resposta, emailEsperado) {

    const convite = resposta?.convite;

    if (
        !convite ||
        typeof convite.id !== 'string' ||
        !/^[a-f0-9]{24}$/i.test(convite.id) ||
        convite.email !== normalizarEmail(emailEsperado) ||
        convite.status !== 'pendente' ||
        typeof convite.codigo !== 'string' ||
        !/^[a-f0-9]{64}$/.test(convite.codigo) ||
        typeof convite.expiraEm !== 'string' ||
        !Number.isFinite(Date.parse(convite.expiraEm)) ||
        Date.parse(convite.expiraEm) <= Date.now()
    ) {
        throw new Error(
            'Não foi possível confirmar os dados do convite criado.'
        );
    }

    return convite;
}

export function validarRespostaCancelamento(resposta, esperado) {
    const convite = resposta?.convite;
    if (!convite || convite.id !== esperado.id ||
        convite.email !== esperado.email || convite.status !== 'cancelado') {
        throw new Error('Não foi possível confirmar o cancelamento.');
    }
    return convite;
}
