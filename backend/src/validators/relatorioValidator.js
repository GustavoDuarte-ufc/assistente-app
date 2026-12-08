const CATEGORIAS = new Set([
    'general',
    'feeding',
    'hydration',
    'mobility',
    'positioning',
    'sleep',
    'elimination',
    'skin_hygiene',
    'medication',
    'vital_signs',
    'incident',
    'other'
]);

function texto(valor, limite, campo, obrigatorio = true) {

    if (typeof valor !== 'string') {
        throw new Error(`${campo} inválido.`);
    }

    const resultado = valor.trim();

    if (
        (obrigatorio && !resultado) ||
        resultado.length > limite
    ) {
        throw new Error(`${campo} inválido.`);
    }

    return resultado;
}

function validarObservacoes(observacoes) {

    if (
        !Array.isArray(observacoes) ||
        observacoes.length < 1 ||
        observacoes.length > 100
    ) {
        throw new Error('Observações inválidas.');
    }

    return observacoes.map(item => {

        if (!item || !CATEGORIAS.has(item.category)) {
            throw new Error('Categoria inválida.');
        }

        return {

            category: item.category,

            description: texto(
                item.description,
                2000,
                'Descrição'
            ),

            reported_time:
                item.reported_time == null
                    ? null
                    : texto(
                        item.reported_time,
                        100,
                        'Horário',
                        false
                    ),

            evidence_text: texto(
                item.evidence_text ?? '',
                2000,
                'Evidência',
                false
            )
        };
    });
}

function validarInformacoesAusentes(lista = []) {

    if (
        !Array.isArray(lista) ||
        lista.length > 100
    ) {
        throw new Error(
            'Informações ausentes inválidas.'
        );
    }

    return lista.map(item =>
        texto(item, 500, 'Informação ausente')
    );
}

function validarData(data) {

    if (
        typeof data !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data)
    ) {
        throw new Error('Data de referência inválida.');
    }

    const convertida = new Date(
        `${data}T00:00:00.000Z`
    );

    if (
        Number.isNaN(convertida.getTime()) ||
        convertida.toISOString().slice(0, 10) !== data
    ) {
        throw new Error('Data de referência inválida.');
    }

    return data;
}

function validarClientId(clientId) {

    if (
        typeof clientId !== 'string' ||
        !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
            .test(clientId)
    ) {
        throw new Error('clientId inválido.');
    }

    return clientId.toLowerCase();
}

function validarVersao(versao) {

    if (
        !Number.isSafeInteger(versao) ||
        versao < 1
    ) {
        throw new Error('Versão inválida.');
    }

    return versao;
}

function validarRelatorio(body) {

    if (!body || typeof body !== 'object') {
        throw new Error('Relatório inválido.');
    }

    if (body.revisado !== true) {
        throw new Error(
            'Confirme a revisão do relatório antes de salvar.'
        );
    }

    if (
        !['audio', 'text', 'manual']
            .includes(body.source)
    ) {
        throw new Error('Origem inválida.');
    }

    return {

        source: body.source,

        content: texto(
            body.content ?? '',
            30000,
            'Relato original',
            body.source !== 'manual'
        ),

        dataReferencia: validarData(
            body.dataReferencia
        ),

        observations: validarObservacoes(
            body.observations
        ),

        missing_information:
            validarInformacoesAusentes(
                body.missing_information
            )
    };
}

module.exports = {
    validarRelatorio,
    validarObservacoes,
    validarInformacoesAusentes,
    validarClientId,
    validarVersao,
    validarData,
    texto
};