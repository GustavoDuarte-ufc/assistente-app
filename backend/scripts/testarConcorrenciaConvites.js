
const assert = require('node:assert/strict');

const API_URL = 'http://localhost:3000/api';

const TOKEN = process.env.TESTE_TOKEN;
const EMAIL = process.env.TESTE_EMAIL?.trim().toLowerCase();

const TOTAL_REQUISICOES = 10;

const MENSAGEM_DUPLICIDADE =
    'Já existe um convite pendente válido para este usuário.';

async function requisicao(endpoint, method = 'GET', body) {
    const resposta = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${TOKEN}`
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(30000)
    });

    const dados = await resposta.json();

    return {
        status: resposta.status,
        dados
    };
}

async function consultarConvites() {
    const resposta = await requisicao('/convites');

    assert.equal(
        resposta.status,
        200,
        'Falha ao consultar os convites.'
    );

    assert.ok(
        Array.isArray(resposta.dados.convites),
        'Listagem de convites inválida.'
    );

    return resposta.dados.convites.filter(
        convite => convite.email === EMAIL
    );
}

async function criarConvite(numero) {
    const resposta = await requisicao(
        '/convites',
        'POST',
        {
            email: EMAIL
        }
    );

    // Não registrar códigos de convite ou tokens
    return {
        numero,
        status: resposta.status,
        mensagem: resposta.dados.mensagem,
        conviteId: resposta.dados.convite?.id
    };
}

async function testarConcorrencia() {
    assert.ok(TOKEN, 'Informe a variável TESTE_TOKEN.');
    assert.ok(EMAIL, 'Informe a variável TESTE_EMAIL.');

    console.log('\n--- TESTE DE CONCORRÊNCIA ---');

    // Consultar o estado inicial
    const convitesAntes = await consultarConvites();

    const pendentesAntes = convitesAntes.filter(
        convite => convite.status === 'pendente'
    );

    assert.equal(
        pendentesAntes.length,
        0,
        'O destinatário já possui um convite pendente válido.'
    );

    console.log(
        `Registros anteriores: ${convitesAntes.length}`
    );

    console.log(
        `Disparando ${TOTAL_REQUISICOES} requisições...`
    );

    const inicio = Date.now();

    // Disparar todas as requisições sem aguardar
    // individualmente pela conclusão de cada uma
    const requisicoes = Array.from(
        { length: TOTAL_REQUISICOES },
        (_, indice) => criarConvite(indice + 1)
    );

    const resultados = await Promise.all(requisicoes);

    const duracao = Date.now() - inicio;

    console.table(
        resultados.map(resultado => ({
            requisicao: resultado.numero,
            status: resultado.status,
            mensagem: resultado.mensagem
        }))
    );

    const criados = resultados.filter(
        resultado => resultado.status === 201
    );

    const conflitos = resultados.filter(
        resultado => resultado.status === 409
    );

    const inesperados = resultados.filter(
        resultado =>
            resultado.status !== 201 &&
            resultado.status !== 409
    );

    // Consultar o estado final
    const convitesDepois = await consultarConvites();

    const pendentesDepois = convitesDepois.filter(
        convite => convite.status === 'pendente'
    );

    const idsDepois = new Set(
        convitesDepois.map(convite => convite.id)
    );

    console.log('\n--- RESUMO ---');

    console.table({
        requisicoes: TOTAL_REQUISICOES,
        criados: criados.length,
        conflitos: conflitos.length,
        inesperados: inesperados.length,
        pendentes: pendentesDepois.length,
        registrosAntes: convitesAntes.length,
        registrosDepois: convitesDepois.length,
        duracaoMs: duracao
    });

    // Validar as respostas HTTP
    assert.equal(criados.length, 1);
    assert.equal(conflitos.length, 9);
    assert.equal(inesperados.length, 0);

    assert.ok(
        conflitos.every(
            resultado =>
                resultado.mensagem === MENSAGEM_DUPLICIDADE
        ),
        'Mensagem de conflito inesperada.'
    );

    // Validar a persistência
    assert.equal(pendentesDepois.length, 1);

    assert.equal(
        convitesDepois.length,
        convitesAntes.length + 1
    );

    assert.equal(
        pendentesDepois[0].id,
        criados[0].conviteId
    );

    // Confirmar a preservação dos registros anteriores
    assert.ok(
        convitesAntes.every(
            convite => idsDepois.has(convite.id)
        ),
        'Um registro anterior não foi preservado.'
    );

    console.log('\nTodos os critérios foram aprovados.');

    console.log(
        'ID do convite criado:',
        criados[0].conviteId
    );
}

testarConcorrencia().catch(erro => {
    console.error('\nTESTE REPROVADO:');
    console.error(erro.message);

    process.exitCode = 1;
});
