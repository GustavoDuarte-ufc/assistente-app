const path = require('path');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const mongoose = require('mongoose');

const conectarBanco = require('../src/config/database');

const Categoria = require('../src/models/OrientacaoCategoria');
const Fonte = require('../src/models/OrientacaoFonte');
const Conteudo = require('../src/models/OrientacaoConteudo');

const categorias = require('../data/orientacoes/categorias.json');
const fontes = require('../data/orientacoes/fontes.json');
const conteudos = require('../data/orientacoes/conteudos.json');

const simular = process.argv.includes('--dry-run');

function validarSlugs(registros, nome) {

    const slugs = new Set();

    for (const registro of registros) {

        if (!/^[a-z0-9-]+$/.test(registro.slug || '')) {
            throw new Error(`Slug inválido em ${nome}.`);
        }

        if (slugs.has(registro.slug)) {
            throw new Error(
                `Slug duplicado em ${nome}: ${registro.slug}`
            );
        }

        slugs.add(registro.slug);
    }

    return slugs;
}

function validarCatalogo() {

    const categoriasValidas = validarSlugs(
        categorias, 'categorias'
    );

    const fontesValidas = validarSlugs(
        fontes, 'fontes'
    );

    validarSlugs(conteudos, 'conteúdos');

    for (const conteudo of conteudos) {

        if (!categoriasValidas.has(conteudo.categoria)) {
            throw new Error(
                `Categoria inválida: ${conteudo.slug}`
            );
        }

        if (
            !Array.isArray(conteudo.referencias) ||
            !conteudo.referencias.length
        ) {
            throw new Error(
                `Conteúdo sem referências: ${conteudo.slug}`
            );
        }

        for (const referencia of conteudo.referencias) {

            if (!fontesValidas.has(referencia.fonte)) {
                throw new Error(
                    `Fonte inválida: ${referencia.fonte}`
                );
            }
        }

        for (const bloco of conteudo.blocos || []) {

            if (
                bloco.fonteImagem &&
                !fontesValidas.has(bloco.fonteImagem)
            ) {
                throw new Error(
                    `Fonte de imagem inválida: ${conteudo.slug}`
                );
            }
        }
    }
}

async function importarRegistros(
    Modelo,
    registros,
    nome,
    dadosAdicionais = {}
) {

    const mapa = new Map();

    let criados = 0;

    for (const registro of registros) {

        let documento = await Modelo.findOne({
            slug: registro.slug
        });

        if (!documento) {

            documento = new Modelo({
                ...registro,
                ...dadosAdicionais
            });

            await documento.validate();

            if (!simular) {
                await documento.save();
            }

            criados++;
        }

        mapa.set(registro.slug, documento._id);
    }

    console.log(
        `${nome}: ${criados} novos de ${registros.length}.`
    );

    return mapa;
}

function prepararConteudo(
    conteudo,
    mapaCategorias,
    mapaFontes
) {

    const {
        categoria,
        referencias,
        blocos = [],
        ...dados
    } = conteudo;

    return {

        slug: dados.slug,

        categoriaId: mapaCategorias.get(categoria),

        titulo: dados.titulo,

        resumo: dados.resumo,

        tipo: dados.tipo,

        urlExterna: dados.urlExterna || '',

        palavrasChave: dados.palavrasChave || [],

        tempoLeituraMinutos:
            dados.tempoLeituraMinutos || 0,

        duracaoSegundos:
            dados.duracaoSegundos || 0,

        disponivelOffline:
            ['video', 'curso'].includes(dados.tipo)
                ? false
                : dados.disponivelOffline !== false,

        destaque: dados.destaque === true,

        referencias: referencias.map(referencia => ({

            fonteId: mapaFontes.get(referencia.fonte),

            paginas: referencia.paginas || [],

            secao: referencia.secao || ''

        })),

        blocos: blocos.map(bloco => {

            const {
                fonteImagem,
                ...dadosBloco
            } = bloco;

            return {
                ...dadosBloco,

                fonteImagemId: fonteImagem
                    ? mapaFontes.get(fonteImagem)
                    : null
            };
        })
    };
}

async function importarConteudos(
    mapaCategorias,
    mapaFontes
) {

    const resultado = {
        criados: 0,
        atualizados: 0,
        inalterados: 0,
        preservados: 0
    };

    for (const conteudo of conteudos) {

        const dados = prepararConteudo(
            conteudo,
            mapaCategorias,
            mapaFontes
        );

        const existente = await Conteudo.findOne({
            slug: dados.slug
        });

        if (!existente) {

            const novo = new Conteudo({

                ...dados,

                status: 'rascunho',

                revisadoPor: '',

                revisadoEm: null,

                publicadoEm: null,

                versao: 1
            });

            await novo.validate();

            if (!simular) {
                await novo.save();
            }

            resultado.criados++;

            continue;
        }

        if (existente.status !== 'rascunho') {

            resultado.preservados++;

            continue;
        }

        existente.set(dados);

        if (!existente.isModified()) {

            resultado.inalterados++;

            continue;
        }

        await existente.validate();

        const alteracoes = {};

        for (const campo of Object.keys(dados)) {

            if (campo !== 'slug') {
                alteracoes[campo] = existente.get(campo);
            }
        }

        if (!simular) {

            const atualizado =
                await Conteudo.updateOne(
                    {
                        _id: existente._id,
                        status: 'rascunho',
                        versao: existente.versao,
                        updatedAt: existente.updatedAt
                    },
                    {
                        $set: alteracoes,
                        $inc: { versao: 1 }
                    },
                    {
                        runValidators: true
                    }
                );

            if (atualizado.matchedCount === 0) {

                resultado.preservados++;

                continue;
            }
        }

        resultado.atualizados++;
    }

    console.table(resultado);
}

async function executar() {

    try {

        validarCatalogo();

        await conectarBanco();

        if (!simular) {

            await Categoria.init();
            await Fonte.init();
            await Conteudo.init();
        }

        if (simular) {
            console.log('SIMULAÇÃO: nenhum conteúdo será gravado.');
        }

        const mapaCategorias =
            await importarRegistros(
                Categoria,
                categorias,
                'Categorias'
            );

        const mapaFontes =
            await importarRegistros(
                Fonte,
                fontes,
                'Fontes',
                {
                    usoAutorizado: 'pendente',
                    verificadoEm: null
                }
            );

        await importarConteudos(
            mapaCategorias,
            mapaFontes
        );

        console.log(
            simular
                ? 'Simulação concluída.'
                : 'Importação concluída com sucesso.'
        );

    } catch (erro) {

        console.error(
            'Erro na importação:',
            erro.message
        );

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();
    }
}

executar();