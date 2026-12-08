const path = require('node:path');

const {
    validarObservacoes,
    validarInformacoesAusentes,
    texto
} = require('../validators/relatorioValidator');

const EXTENSOES = new Set([
    '.wav',
    '.mp3',
    '.m4a',
    '.ogg',
    '.opus',
    '.webm',
    '.flac'
]);

function erroServico(mensagem, status = 502) {

    const erro = new Error(mensagem);

    erro.status = status;

    return erro;
}

async function requisicaoAgente(endpoint, body) {

    const url = process.env.AI_AGENT_URL;
    const chave = process.env.AI_AGENT_KEY;

    if (!url || !chave) {
        throw erroServico(
            'Agente de IA não configurado.',
            503
        );
    }

    const multipart = body instanceof FormData;

    const headers = {
        'X-Internal-API-Key': chave
    };

    if (!multipart) {
        headers['Content-Type'] = 'application/json';
    }

    try {

        const resposta = await fetch(
            `${url.replace(/\/+$/, '')}${endpoint}`,
            {
                method: 'POST',

                headers,

                body: multipart
                    ? body
                    : JSON.stringify(body),

                signal: AbortSignal.timeout(120000),

                redirect: 'error'
            }
        );

        if (!resposta.ok) {

            if ([400, 413, 422].includes(resposta.status)) {
                throw erroServico(
                    'O agente não conseguiu processar o relato.',
                    resposta.status
                );
            }

            throw erroServico(
                'Não foi possível processar o relato com IA.'
            );
        }

        return await resposta.json();

    } catch (erro) {

        if (erro.status) {
            throw erro;
        }

        if (
            erro.name === 'TimeoutError' ||
            erro.name === 'AbortError'
        ) {
            throw erroServico(
                'Tempo limite do processamento excedido.',
                504
            );
        }

        throw erroServico(
            'Não foi possível conectar ao agente de IA.'
        );
    }
}

function normalizarTexto(valor) {

    return valor
        .normalize('NFC')
        .toLocaleLowerCase('pt-BR')
        .replace(/\s+/g, ' ')
        .trim();
}

async function interpretar(dados) {

    let resultado;

    try {

        resultado = await requisicaoAgente(
            '/api/v1/interpretations',
            dados
        );

        if (
            resultado.patient_id !== dados.patient_id ||
            resultado.caregiver_id !== dados.caregiver_id ||
            resultado.source !== dados.source
        ) {
            throw new Error('Identidade divergente.');
        }

        const observacoes = validarObservacoes(
            resultado.observations
        );

        const conteudo = normalizarTexto(
            dados.content
        );

        const observations = observacoes.map(item => {

            const evidencia = normalizarTexto(
                item.evidence_text
            );

            return {

                ...item,

                evidence_verified:
                    evidencia.length > 0 &&
                    conteudo.includes(evidencia)
            };
        });

        return {

            source: dados.source,

            content: dados.content,

            received_at: dados.received_at,

            observations,

            missing_information:
                validarInformacoesAusentes(
                    resultado.missing_information
                ),

            review_required: true
        };

    } catch (erro) {

        if (erro.status) {
            throw erro;
        }

        throw erroServico(
            'O agente retornou um relatório inválido.'
        );
    }
}

async function processarAudio(
    arquivo,
    idosoId,
    cuidadorId
) {

    if (!arquivo?.buffer?.length) {
        throw erroServico(
            'Arquivo de áudio obrigatório.',
            400
        );
    }

    const extensao = path.extname(
        arquivo.originalname
    ).toLowerCase();

    if (!EXTENSOES.has(extensao)) {
        throw erroServico(
            'Formato de áudio não permitido.',
            400
        );
    }

    if (arquivo.size > 20 * 1024 * 1024) {
        throw erroServico(
            'O áudio ultrapassa o limite de 20 MB.',
            413
        );
    }

    const formulario = new FormData();

    formulario.append(
        'patient_id',
        String(idosoId)
    );

    formulario.append(
        'caregiver_id',
        String(cuidadorId)
    );

    formulario.append(
        'file',

        new Blob(
            [arquivo.buffer],
            {
                type: arquivo.mimetype
            }
        ),

        `relato${extensao}`
    );

    const normalizado = await requisicaoAgente(
        '/api/v1/audio',
        formulario
    );

    if (
        normalizado.patient_id !== String(idosoId) ||
        normalizado.caregiver_id !== String(cuidadorId) ||
        normalizado.source !== 'audio' ||
        typeof normalizado.content !== 'string' ||
        !normalizado.content.trim() ||
        normalizado.content.length > 30000
    ) {
        throw erroServico(
            'Transcrição inválida retornada pelo agente.'
        );
    }

    return interpretar({

        patient_id: String(idosoId),

        caregiver_id: String(cuidadorId),

        source: 'audio',

        content: normalizado.content,

        received_at: new Date().toISOString()
    });
}

async function processarTexto(
    relato,
    idosoId,
    cuidadorId
) {

    const content = texto(
        relato,
        5000,
        'Relato'
    );

    return interpretar({

        patient_id: String(idosoId),

        caregiver_id: String(cuidadorId),

        source: 'text',

        content,

        received_at: new Date().toISOString()
    });
}

module.exports = {
    processarAudio,
    processarTexto
};