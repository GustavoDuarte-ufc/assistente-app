
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const { spawnSync } = require('child_process');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const conectarBanco = require(
    '../src/config/database'
);

const Conteudo = require(
    '../src/models/OrientacaoConteudo'
);

const Categoria = require(
    '../src/models/OrientacaoCategoria'
);

const Fonte = require(
    '../src/models/OrientacaoFonte'
);

const DIRETORIO = path.resolve(
    __dirname,
    '../data/orientacoes'
);

const SIMULAR = process.argv.includes('--dry-run');

const PUBLICAR = process.argv.includes('--publicar');

const AVISO =
    'Material demonstrativo de um MVP acadêmico. ' +
    'Ainda não validado por profissionais de saúde. ' +
    'Não deve ser utilizado para orientar cuidados reais.';

const REVISOR =
    'Publicação demonstrativa MVP acadêmico - ' +
    'validação profissional pendente';

const CREDITOS =
    'Autor: Sergio Palao. ' +
    'Proprietário: Gobierno de Aragón (Espanha). ' +
    'Origem: ARASAAC (https://arasaac.org). ' +
    'Licença: CC BY-NC-SA.';

function lerJSON(nome) {

    return JSON.parse(

        fs.readFileSync(

            path.join(DIRETORIO, nome),

            'utf8'
        )
    );
}

function validarPictograma(imagem) {

    if (!imagem) {

        throw new Error(
            'Pictograma não selecionado.'
        );
    }

    if (
        !Number.isInteger(imagem.id) ||
        imagem.id <= 0
    ) {

        throw new Error(
            'ID do pictograma inválido.'
        );
    }

    const urlEsperada =
        `https://static.arasaac.org/pictograms/` +
        `${imagem.id}/${imagem.id}_500.png`;

    if (imagem.imagemUrl !== urlEsperada) {

        throw new Error(
            'URL do pictograma inválida.'
        );
    }

    if (!imagem.textoAlternativo?.trim()) {

        throw new Error(
            'Descrição acessível obrigatória.'
        );
    }
}

async function validarFontes(referencias) {

    if (!referencias.length) {

        throw new Error(
            'Artigo original sem referências.'
        );
    }

    for (const referencia of referencias) {

        const fonte = await Fonte.findById(
            referencia.fonteId
        ).lean();

        if (
            !fonte ||
            !fonte.ativo ||
            !fonte.verificadoEm ||
            ![
                'somente-link',
                'reproducao-autorizada'
            ].includes(fonte.usoAutorizado)
        ) {

            throw new Error(
                'Fonte bibliográfica indisponível.'
            );
        }

        if (
            fonte.tipo === 'pdf' &&
            !referencia.paginas?.length
        ) {

            throw new Error(
                'Referência sem páginas.'
            );
        }
    }
}

async function prepararGuia(
    guia,
    selecionados,
    fonteArasaac
) {

    const categoria = await Categoria.findOne({

        slug: guia.categoria,

        ativo: true

    }).lean();

    if (!categoria) {

        throw new Error(
            `Categoria não encontrada: ${guia.categoria}`
        );
    }

    const artigo = await Conteudo.findOne({

        slug: guia.artigoSlug,

        tipo: 'artigo',

        status: 'publicado'

    }).lean();

    if (!artigo) {

        throw new Error(
            `Artigo não encontrado: ${guia.artigoSlug}`
        );
    }

    if (
        String(artigo.categoriaId) !==
        String(categoria._id)
    ) {

        throw new Error(
            'Categoria diferente do artigo original.'
        );
    }

    if (!artigo.blocos?.length) {

        throw new Error(
            'Artigo original sem conteúdo.'
        );
    }

    await validarFontes(
        artigo.referencias || []
    );

    const blocos = [

        {
            tipo: 'alerta',

            texto: AVISO
        },

        {
            tipo: 'titulo',

            texto: 'Conhecendo o tema em imagens'
        },

        {
            tipo: 'paragrafo',

            texto:
                'As imagens abaixo representam conceitos ' +
                'relacionados ao tema. Não constituem ' +
                'uma sequência de procedimentos clínicos.'
        }
    ];

    for (const imagem of guia.imagens) {

        const selecionada =
            selecionados[guia.slug]?.[imagem.termo];

        validarPictograma(selecionada);

        blocos.push({

            tipo: 'imagem',

            imagemUrl: selecionada.imagemUrl,

            textoAlternativo:
                selecionada.textoAlternativo,

            credito: CREDITOS,

            fonteImagemId: fonteArasaac._id
        });
    }

    blocos.push({

        tipo: 'titulo',

        texto: 'Orientações educativas'
    });

    for (const bloco of artigo.blocos) {

        // Preserva o conteúdo textual original.
        // Imagens anteriores não são copiadas.

        if (
            bloco.tipo === 'imagem' ||
            bloco.imagemUrl
        ) {

            continue;
        }

        blocos.push({

            tipo: bloco.tipo,

            texto: bloco.texto || '',

            itens: bloco.itens || []
        });
    }

    const referencias = artigo.referencias.map(
        referencia => ({

            fonteId: referencia.fonteId,

            paginas: referencia.paginas || [],

            secao: referencia.secao || ''
        })
    );

    if (
        !referencias.some(ref =>

            String(ref.fonteId) ===
            String(fonteArasaac._id)

        )
    ) {

        referencias.push({

            fonteId: fonteArasaac._id,

            paginas: [],

            secao:
                'Pictogramas utilizados como apoio visual.'
        });
    }

    const prefixo =
        '[MVP acadêmico — sem validação clínica] ';

    const resumoOriginal = artigo.resumo || '';

    const resumo = resumoOriginal.startsWith(prefixo)

        ? resumoOriginal

        : `${prefixo}${resumoOriginal}`;

    return {

        slug: guia.slug,

        categoriaId: categoria._id,

        titulo: guia.titulo,

        resumo: resumo.slice(0, 1000),

        tipo: 'ilustrado',

        blocos,

        referencias,

        palavrasChave: [

            ...new Set([

                ...(artigo.palavrasChave || []),

                'ilustrado',

                'pictograma',

                'acessibilidade'
            ])
        ],

        tempoLeituraMinutos:
            (artigo.tempoLeituraMinutos || 2) + 1,

        disponivelOffline: true,

        destaque: true,

        status: 'rascunho',

        revisadoPor: '',

        revisadoEm: null,

        publicadoEm: null,

        versao: 1
    };
}

function publicarGuia(slug) {

    const script = path.resolve(
        __dirname,
        'publicarOrientacao.js'
    );

    const resultado = spawnSync(

        process.execPath,

        [

            script,

            slug,

            REVISOR,

            '--confirmar-revisao'
        ],

        {

            stdio: 'inherit',

            shell: false
        }
    );

    if (resultado.error) {

        throw resultado.error;
    }

    if (resultado.status !== 0) {

        throw new Error(
            `Falha na publicação: ${slug}`
        );
    }
}

async function executar() {

    try {

        if (process.env.NODE_ENV === 'production') {

            throw new Error(
                'Operação demonstrativa proibida em produção.'
            );
        }

        if (SIMULAR && PUBLICAR) {

            throw new Error(
                'Utilize apenas um modo de execução.'
            );
        }

        const catalogo = lerJSON(
            'ilustrados.json'
        );

        const selecionados = lerJSON(
            'pictogramasSelecionados.json'
        );

        if (
            !Array.isArray(catalogo) ||
            catalogo.length !== 14
        ) {

            throw new Error(
                'Esperados exatamente 14 guias.'
            );
        }

        const slugs = catalogo.map(
            guia => guia.slug
        );

        if (new Set(slugs).size !== slugs.length) {

            throw new Error(
                'Existem slugs duplicados.'
            );
        }

        await conectarBanco();

        const fonteArasaac = await Fonte.findOne({

            slug: 'arasaac',

            tipo: 'pictograma',

            ativo: true,

            usoAutorizado:
                'reproducao-autorizada'

        }).lean();

        if (
            !fonteArasaac ||
            !fonteArasaac.verificadoEm
        ) {

            throw new Error(
                'A fonte ARASAAC precisa ser configurada.'
            );
        }

        const preparados = [];

        // Primeiro valida todos os guias.
        // Nenhum conteúdo é criado nesta fase.

        for (const guia of catalogo) {

            const existente = await Conteudo.findOne({

                slug: guia.slug

            }).lean();

            if (existente) {

                if (existente.tipo !== 'ilustrado') {

                    throw new Error(
                        `Slug já utilizado: ${guia.slug}`
                    );
                }

                preparados.push({

                    slug: guia.slug,

                    existente: true,

                    status: existente.status
                });

                continue;
            }

            const dados = await prepararGuia(

                guia,

                selecionados,

                fonteArasaac
            );

            const documento = new Conteudo(dados);

            await documento.validate();

            preparados.push({

                slug: guia.slug,

                existente: false,

                status: 'novo',

                dados
            });
        }

        console.table(

            preparados.map(item => ({

                slug: item.slug,

                status: item.status,

                existente: item.existente
            }))
        );

        if (SIMULAR) {

            console.log(
                '\nSimulação concluída.'
            );

            console.log(
                'Nenhum conteúdo foi criado ou publicado.'
            );

            return;
        }

        await Conteudo.init();

        let criados = 0;

        let publicados = 0;

        let preservados = 0;

        let falhas = 0;

        for (const item of preparados) {

            if (!item.existente) {

                await Conteudo.create(item.dados);

                criados++;

                console.log(
                    `Criado: ${item.slug}`
                );

            } else {

                preservados++;
            }

            const podePublicar =

                !item.existente ||

                item.status === 'rascunho';

            if (PUBLICAR && podePublicar) {

                try {

                    publicarGuia(item.slug);

                    publicados++;

                } catch (erro) {

                    falhas++;

                    console.error(
                        erro.message
                    );
                }
            }
        }

        console.table({

            total: preparados.length,

            criados,

            publicados,

            preservados,

            falhas
        });

        if (falhas > 0) {

            process.exitCode = 1;
        }

        console.log(
            '\nImportação concluída.'
        );

    } catch (erro) {

        console.error(
            'Erro:',
            erro.message
        );

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();
    }
}

executar();