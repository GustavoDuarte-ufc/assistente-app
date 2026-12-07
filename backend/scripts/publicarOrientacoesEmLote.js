const fs = require('fs');
const path = require('path');

const { spawnSync } = require('child_process');

const arquivoRevisoes = path.resolve(
    __dirname,
    '../data/orientacoes/revisoes.json'
);

const arquivoConteudos = path.resolve(
    __dirname,
    '../data/orientacoes/conteudos.json'
);

const scriptPublicacao = path.resolve(
    __dirname,
    'publicarOrientacao.js'
);

const executarPublicacao =
    process.argv.includes('--publicar');

function carregarJSON(arquivo) {

    const dados = JSON.parse(
        fs.readFileSync(arquivo, 'utf8')
    );

    if (!Array.isArray(dados)) {
        throw new Error(
            `Arquivo inválido: ${arquivo}`
        );
    }

    return dados;
}

function executar() {

    const revisoes = carregarJSON(arquivoRevisoes);

    const conteudos = carregarJSON(arquivoConteudos);

    const mapa = new Map(
        conteudos.map(item => [item.slug, item])
    );

    const aprovados = [];

    const slugs = new Set();

    for (const revisao of revisoes) {

        if (!mapa.has(revisao.slug)) {
            throw new Error(
                `Conteúdo inexistente: ${revisao.slug}`
            );
        }

        if (slugs.has(revisao.slug)) {
            throw new Error(
                `Revisão duplicada: ${revisao.slug}`
            );
        }

        slugs.add(revisao.slug);

        if (revisao.aprovado !== true) {
            continue;
        }

        if (
            typeof revisao.revisor !== 'string' ||
            !revisao.revisor.trim() ||
            revisao.revisor === 'NOME_REAL_DO_REVISOR' ||
            revisao.revisaoBibliografica !== true ||
            revisao.revisaoTecnica !== true ||
            revisao.licenciamentoVerificado !== true
        ) {

            throw new Error(
                `Aprovação incompleta: ${revisao.slug}`
            );
        }

        aprovados.push(revisao);
    }

    console.log('\n=== PUBLICAÇÃO DE ORIENTAÇÕES ===\n');

    console.log({
        catalogo: conteudos.length,
        aprovados: aprovados.length,
        semAprovacao:
            conteudos.length - aprovados.length,
        modo: executarPublicacao
            ? 'PUBLICAÇÃO'
            : 'SIMULAÇÃO'
    });

    console.table(
        aprovados.map(item => ({
            slug: item.slug,
            titulo: mapa.get(item.slug).titulo,
            revisor: item.revisor
        }))
    );

    if (!executarPublicacao) {

        console.log(
            '\nSimulação concluída. Nenhum registro alterado.'
        );

        return;
    }

    let sucessos = 0;
    let falhas = 0;

    for (const item of aprovados) {

        console.log(
            `\nProcessando: ${item.slug}`
        );

        const resultado = spawnSync(
            process.execPath,
            [
                scriptPublicacao,
                item.slug,
                item.revisor,
                '--confirmar-revisao'
            ],
            {
                stdio: 'inherit',
                shell: false
            }
        );

        if (
            resultado.error ||
            resultado.status !== 0
        ) {

            falhas++;

            console.error(
                `Falha: ${item.slug}`
            );

        } else {

            sucessos++;
        }
    }

    console.log('\n=== RESULTADO ===');

    console.table({
        processadosComSucesso: sucessos,
        falhas
    });

    if (falhas > 0) {
        process.exitCode = 1;
    }
}

try {

    executar();

} catch (erro) {

    console.error(
        'Erro:',
        erro.message
    );

    process.exitCode = 1;
}