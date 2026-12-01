
const assert = require('node:assert/strict');

const API_URL = 'http://localhost:3000/api';

const TOKEN_A = process.env.TESTE_TOKEN;
const TOKEN_B = process.env.TESTE_TOKEN_B;

const EMAIL = process.env.TESTE_EMAIL_ISOLAMENTO
    ?.trim()
    .toLowerCase();

const MENSAGEM_DUPLICIDADE =
    'Já existe um convite pendente válido para este usuário.';

async function requisicao(token, endpoint, method = 'GET', body) {
    const resposta = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(30000)
    });

    return {
        status: resposta.status,
        dados: await resposta.json()
    };
}

async function consultarConvites(token) {
    const resposta = await requisicao(token, '/convites');

    assert.equal(resposta.status, 200);
    assert.ok(resposta.dados.idosoId);
    assert.ok(Array.isArray(resposta.dados.convites));

    return resposta.dados;
}

async function criarConvite(token) {
    return requisicao(token, '/convites', 'POST', {
        email: EMAIL
    });
}

async function executarTeste() {
    assert.ok(TOKEN_A, 'Informe TESTE_TOKEN.');
    assert.ok(TOKEN_B, 'Informe TESTE_TOKEN_B.');
    assert.ok(EMAIL, 'Informe TESTE_EMAIL_ISOLAMENTO.');

    assert.notEqual(
        TOKEN_A,
        TOKEN_B,
        'Utilize dois administradores diferentes.'
    );

    console.log('\n--- TC06: ISOLAMENTO ENTRE AMBIENTES ---');

    const [antesA, antesB] = await Promise.all([
        consultarConvites(TOKEN_A),
        consultarConvites(TOKEN_B)
    ]);

    assert.notEqual(
        antesA.idosoId,
        antesB.idosoId,
        'Os administradores devem pertencer a ambientes diferentes.'
    );

    for (const ambiente of [antesA, antesB]) {
        assert.equal(
            ambiente.convites.filter(
                convite =>
                    convite.email === EMAIL &&
                    convite.status === 'pendente'
            ).length,
            0,
            'Já existe convite pendente no ambiente.'
        );
    }

    // ETAPA 1: criar simultaneamente nos dois ambientes
    const [criacaoA, criacaoB] = await Promise.all([
        criarConvite(TOKEN_A),
        criarConvite(TOKEN_B)
    ]);

    assert.equal(criacaoA.status, 201);
    assert.equal(criacaoB.status, 201);

    const idA = criacaoA.dados.convite?.id;
    const idB = criacaoB.dados.convite?.id;

    assert.ok(idA);
    assert.ok(idB);
    assert.notEqual(idA, idB);

    console.log('Criação nos dois ambientes: OK');

    // ETAPA 2: verificar isolamento da listagem
    const [listaA, listaB] = await Promise.all([
        consultarConvites(TOKEN_A),
        consultarConvites(TOKEN_B)
    ]);

    assert.equal(listaA.idosoId, antesA.idosoId);
    assert.equal(listaB.idosoId, antesB.idosoId);

    assert.ok(listaA.convites.some(c => c.id === idA));
    assert.ok(listaB.convites.some(c => c.id === idB));

    assert.ok(!listaA.convites.some(c => c.id === idB));
    assert.ok(!listaB.convites.some(c => c.id === idA));

    console.log('Isolamento da listagem: OK');

    // ETAPA 3: tentar cancelar convites de outro ambiente
    const [cancelamentoA, cancelamentoB] = await Promise.all([
        requisicao(
            TOKEN_A,
            `/convites/${idB}/cancelar`,
            'PATCH'
        ),
        requisicao(
            TOKEN_B,
            `/convites/${idA}/cancelar`,
            'PATCH'
        )
    ]);

    assert.equal(cancelamentoA.status, 404);
    assert.equal(cancelamentoB.status, 404);

    console.log('Cancelamentos indevidos bloqueados: OK');

    // ETAPA 4: verificar duplicidades dentro de cada ambiente
    const [duplicidadeA, duplicidadeB] = await Promise.all([
        criarConvite(TOKEN_A),
        criarConvite(TOKEN_B)
    ]);

    assert.equal(duplicidadeA.status, 409);
    assert.equal(duplicidadeB.status, 409);

    assert.equal(
        duplicidadeA.dados.mensagem,
        MENSAGEM_DUPLICIDADE
    );

    assert.equal(
        duplicidadeB.dados.mensagem,
        MENSAGEM_DUPLICIDADE
    );

    console.log('Duplicidades bloqueadas: OK');

    // ETAPA 5: confirmar a integridade final
    const [finalA, finalB] = await Promise.all([
        consultarConvites(TOKEN_A),
        consultarConvites(TOKEN_B)
    ]);

    assert.equal(finalA.idosoId, antesA.idosoId);
    assert.equal(finalB.idosoId, antesB.idosoId);

    const pendentesA = finalA.convites.filter(
        c => c.email === EMAIL && c.status === 'pendente'
    );

    const pendentesB = finalB.convites.filter(
        c => c.email === EMAIL && c.status === 'pendente'
    );

    assert.equal(pendentesA.length, 1);
    assert.equal(pendentesB.length, 1);

    assert.equal(pendentesA[0].id, idA);
    assert.equal(pendentesB[0].id, idB);

    assert.equal(
        finalA.convites.length,
        antesA.convites.length + 1
    );

    assert.equal(
        finalB.convites.length,
        antesB.convites.length + 1
    );

    assert.ok(!finalA.convites.some(c => c.id === idB));
    assert.ok(!finalB.convites.some(c => c.id === idA));

    assert.ok(
        antesA.convites.every(
            c => finalA.convites.some(f => f.id === c.id)
        )
    );

    assert.ok(
        antesB.convites.every(
            c => finalB.convites.some(f => f.id === c.id)
        )
    );

    console.table([
        {
            ambiente: 'A',
            criacao: criacaoA.status,
            cancelamentoIndevido: cancelamentoA.status,
            duplicidade: duplicidadeA.status,
            pendentes: pendentesA.length
        },
        {
            ambiente: 'B',
            criacao: criacaoB.status,
            cancelamentoIndevido: cancelamentoB.status,
            duplicidade: duplicidadeB.status,
            pendentes: pendentesB.length
        }
    ]);

    console.log('ID do convite A:', idA);
    console.log('ID do convite B:', idB);

    console.log('\nTC06 APROVADO.');
}

executarTeste().catch(erro => {
    console.error('\nTC06 REPROVADO:');
    console.error(erro.message);

    process.exitCode = 1;
});
