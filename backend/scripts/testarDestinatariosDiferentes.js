
const assert = require('node:assert/strict');

const API_URL = 'http://localhost:3000/api';

const TOKEN = process.env.TESTE_TOKEN;

const EMAILS = [
    process.env.TESTE_EMAIL_1,
    process.env.TESTE_EMAIL_2,
    process.env.TESTE_EMAIL_3
].map(email => email?.trim().toLowerCase());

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

    return {
        status: resposta.status,
        dados: await resposta.json()
    };
}

async function consultarConvites() {
    const resposta = await requisicao('/convites');

    assert.equal(resposta.status, 200);
    assert.ok(Array.isArray(resposta.dados.convites));

    return resposta.dados;
}

async function criarConvite(email) {
    const resposta = await requisicao(
        '/convites',
        'POST',
        { email }
    );

    return {
        email,
        status: resposta.status,
        mensagem: resposta.dados.mensagem,
        conviteId: resposta.dados.convite?.id
    };
}

async function executarTeste() {
    assert.ok(TOKEN, 'Informe TESTE_TOKEN.');

    assert.ok(
        EMAILS.every(Boolean),
        'Informe os três e-mails de teste.'
    );

    assert.equal(
        new Set(EMAILS).size,
        3,
        'Os e-mails precisam ser diferentes.'
    );

    console.log('\n--- TC05: DESTINATÁRIOS DIFERENTES ---');

    const antes = await consultarConvites();

    for (const email of EMAILS) {
        const pendentes = antes.convites.filter(
            convite =>
                convite.email === email &&
                convite.status === 'pendente'
        );

        assert.equal(
            pendentes.length,
            0,
            `Já existe convite pendente para ${email}.`
        );
    }

    // Criar três convites simultaneamente
    const resultados = await Promise.all(
        EMAILS.map(email => criarConvite(email))
    );

    console.table(resultados);

    // Todas as criações devem ser bem-sucedidas
    for (const resultado of resultados) {
        assert.equal(resultado.status, 201);
        assert.ok(resultado.conviteId);
    }

    assert.equal(
        new Set(
            resultados.map(resultado => resultado.conviteId)
        ).size,
        3,
        'Os convites precisam possuir IDs diferentes.'
    );

    const depois = await consultarConvites();

    // Confirmar o mesmo ambiente
    assert.equal(depois.idosoId, antes.idosoId);

    // Confirmar exatamente três novos documentos
    assert.equal(
        depois.convites.length,
        antes.convites.length + 3
    );

    for (const resultado of resultados) {
        const pendentes = depois.convites.filter(
            convite =>
                convite.email === resultado.email &&
                convite.status === 'pendente'
        );

        assert.equal(pendentes.length, 1);

        assert.equal(
            pendentes[0].id,
            resultado.conviteId
        );
    }

    // Preservar os registros anteriores
    const idsDepois = new Set(
        depois.convites.map(convite => convite.id)
    );

    assert.ok(
        antes.convites.every(
            convite => idsDepois.has(convite.id)
        ),
        'Registros anteriores não foram preservados.'
    );

    console.log('\n--- RESUMO ---');

    console.table({
        requisicoes: resultados.length,
        criados: resultados.filter(r => r.status === 201).length,
        registrosAntes: antes.convites.length,
        registrosDepois: depois.convites.length
    });

    console.log('\nTC05 APROVADO.');
}

executarTeste().catch(erro => {
    console.error('\nTC05 REPROVADO:');
    console.error(erro.message);

    process.exitCode = 1;
});
