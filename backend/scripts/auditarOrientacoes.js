const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const conectarBanco = require('../src/config/database');

const OrientacaoConteudo = require(
    '../src/models/OrientacaoConteudo'
);

const OrientacaoFonte = require(
    '../src/models/OrientacaoFonte'
);

const OrientacaoCategoria = require(
    '../src/models/OrientacaoCategoria'
);

async function executar() {

    await conectarBanco();

    const conteudos = await OrientacaoConteudo
        .find()
        .populate('referencias.fonteId')
        .populate('blocos.fonteImagemId')
        .populate('categoriaId')
        .lean();

    const resultados = [];

    for (const conteudo of conteudos) {

        const pendencias = [];

        if (!conteudo.categoriaId?.ativo) {
            pendencias.push('Categoria indisponível');
        }

        if (!conteudo.referencias?.length) {
            pendencias.push('Sem referências');
        }

        for (const referencia of conteudo.referencias || []) {

            const fonte = referencia.fonteId;

            if (!fonte) {
                pendencias.push('Fonte inexistente');
                continue;
            }

            if (!fonte.ativo) {
                pendencias.push(
                    `Fonte inativa: ${fonte.slug}`
                );
            }

            if (
                !fonte.verificadoEm ||
                !['somente-link', 'reproducao-autorizada']
                    .includes(fonte.usoAutorizado)
            ) {
                pendencias.push(
                    `Fonte pendente: ${fonte.slug}`
                );
            }

            if (
                ['artigo', 'ilustrado'].includes(conteudo.tipo) &&
                fonte.tipo === 'pdf' &&
                !referencia.paginas?.length
            ) {
                pendencias.push(
                    `Páginas ausentes: ${fonte.slug}`
                );
            }
        }

        if (
            ['artigo', 'ilustrado'].includes(conteudo.tipo) &&
            !conteudo.blocos?.length
        ) {
            pendencias.push('Artigo sem conteúdo');
        }

        if (
            ['video', 'curso'].includes(conteudo.tipo)
        ) {

            let urlValida = false;

            try {
                const url = new URL(conteudo.urlExterna);

                urlValida =
                    url.protocol === 'https:' &&
                    !url.username &&
                    !url.password;

            } catch {
                urlValida = false;
            }

            if (!urlValida) {
                pendencias.push('Link externo inválido');
            }

            if (conteudo.disponivelOffline) {
                pendencias.push(
                    'Material externo marcado como offline'
                );
            }
        }

        for (const bloco of conteudo.blocos || []) {

            if (bloco.tipo !== 'imagem') {
                continue;
            }

            const fonte = bloco.fonteImagemId;

            if (
                !fonte?.ativo ||
                !fonte.verificadoEm ||
                fonte.usoAutorizado !==
                    'reproducao-autorizada'
            ) {
                pendencias.push('Imagem sem autorização');
            }

            if (!bloco.textoAlternativo?.trim()) {
                pendencias.push('Imagem sem texto alternativo');
            }

            if (!bloco.credito?.trim()) {
                pendencias.push('Imagem sem crédito');
            }
        }

        if (
            !conteudo.revisadoPor?.trim() ||
            !conteudo.revisadoEm
        ) {
            pendencias.push('Revisão humana pendente');
        }

        if (conteudo.status !== 'publicado') {
            pendencias.push('Publicação pendente');
        }

        resultados.push({
            slug: conteudo.slug,
            titulo: conteudo.titulo,
            tipo: conteudo.tipo,
            categoria: conteudo.categoriaId?.nome,
            status: conteudo.status,
            versao: conteudo.versao,
            pendencias: [...new Set(pendencias)]
        });
    }

    const resumo = {
        total: resultados.length,

        artigos: resultados.filter(
            item => item.tipo === 'artigo'
        ).length,

        videos: resultados.filter(
            item => item.tipo === 'video'
        ).length,

        publicados: resultados.filter(
            item => item.status === 'publicado'
        ).length,

        rascunhos: resultados.filter(
            item => item.status === 'rascunho'
        ).length,

        comPendencias: resultados.filter(
            item => item.pendencias.length > 0
        ).length,

        semPendenciasEstruturais: resultados.filter(
            item => item.pendencias.length === 0
        ).length
    };

    console.log('\n=== AUDITORIA DE ORIENTAÇÕES ===\n');

    console.table(resumo);

    console.table(
        resultados.map(item => ({
            slug: item.slug,
            status: item.status,
            pendencias: item.pendencias.join('; ')
        }))
    );

    const destino = path.resolve(
        __dirname,
        '../data/orientacoes/auditoria.json'
    );

    fs.writeFileSync(
        destino,
        JSON.stringify({
            geradoEm: new Date().toISOString(),
            resumo,
            conteudos: resultados
        }, null, 4),
        'utf8'
    );

    console.log('\nRelatório gerado em:');
    console.log(destino);
}

async function iniciar() {

    try {

        await executar();

    } catch (erro) {

        console.error(
            'Erro durante a auditoria:',
            erro.message
        );

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();
    }
}

iniciar();