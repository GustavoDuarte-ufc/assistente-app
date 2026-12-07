const path = require('path');
const mongoose = require('mongoose');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const conectarBanco = require('../src/config/database');

const Conteudo = require('../src/models/OrientacaoConteudo');
const Fonte = require('../src/models/OrientacaoFonte');
const Categoria = require('../src/models/OrientacaoCategoria');

const AVISO =
    'Conteúdo demonstrativo de um MVP acadêmico. ' +
    'Ainda não validado por profissionais de saúde. ' +
    'Não deve ser utilizado para orientar cuidados reais.';

const RESPONSAVEL =
    'Publicação demonstrativa do MVP - validação profissional pendente';

const publicar = process.argv.includes('--publicar');

async function executar() {

    try {

        if (process.env.NODE_ENV === 'production') {

            throw new Error(
                'A publicação demonstrativa não é permitida em produção.'
            );
        }

        await conectarBanco();

        const artigos = await Conteudo.find({

            tipo: 'artigo',

            slug: {
                $ne: 'demonstracao-acessibilidade'
            }

        })
            .populate('categoriaId')
            .populate('referencias.fonteId');

        if (artigos.length !== 42) {

            throw new Error(
                `Esperados 42 artigos, encontrados ${artigos.length}.`
            );
        }

        const resultado = {

            total: artigos.length,

            aptos: 0,

            publicados: 0,

            preservados: 0,

            pendentes: 0
        };

        const detalhes = [];

        for (const artigo of artigos) {

            const pendencias = [];

            if (artigo.status !== 'rascunho') {

                resultado.preservados++;

                detalhes.push({

                    slug: artigo.slug,

                    resultado: 'Preservado',

                    motivo: artigo.status
                });

                continue;
            }

            if (!artigo.categoriaId?.ativo) {

                pendencias.push(
                    'Categoria indisponível'
                );
            }

            if (!artigo.blocos?.length) {

                pendencias.push(
                    'Artigo sem conteúdo'
                );
            }

            if (!artigo.referencias?.length) {

                pendencias.push(
                    'Artigo sem referências'
                );
            }

            for (const ref of artigo.referencias || []) {

                const fonte = ref.fonteId;

                if (
                    !fonte ||
                    !fonte.ativo ||
                    !fonte.verificadoEm ||
                    ![
                        'somente-link',
                        'reproducao-autorizada'
                    ].includes(fonte.usoAutorizado)
                ) {

                    pendencias.push(
                        'Fonte não verificada'
                    );
                }

                if (
                    fonte?.tipo === 'pdf' &&
                    !ref.paginas?.length
                ) {

                    pendencias.push(
                        'Referência sem páginas'
                    );
                }
            }

            for (const bloco of artigo.blocos || []) {

                if (bloco.tipo !== 'imagem') {
                    continue;
                }

                const fonteImagem = bloco.fonteImagemId

                    ? await Fonte.findById(
                        bloco.fonteImagemId
                    )

                    : null;

                if (
                    !fonteImagem ||
                    !fonteImagem.ativo ||
                    !fonteImagem.verificadoEm ||
                    fonteImagem.usoAutorizado !==
                        'reproducao-autorizada' ||
                    !bloco.credito ||
                    !bloco.textoAlternativo
                ) {

                    pendencias.push(
                        'Imagem sem autorização ou crédito'
                    );
                }
            }

            if (pendencias.length) {

                resultado.pendentes++;

                detalhes.push({

                    slug: artigo.slug,

                    resultado: 'Pendente',

                    motivo: pendencias.join('; ')
                });

                continue;
            }

            resultado.aptos++;

            if (!publicar) {

                detalhes.push({

                    slug: artigo.slug,

                    resultado: 'Apto para demonstração',

                    motivo: ''
                });

                continue;
            }

            const blocos = artigo.blocos.map(
                bloco => bloco.toObject()
            );

            const possuiAviso = blocos.some(
                bloco => bloco.texto === AVISO
            );

            if (!possuiAviso) {

                blocos.unshift({

                    tipo: 'alerta',

                    texto: AVISO,

                    itens: []
                });
            }

            const resumo = artigo.resumo || '';

            const prefixo =
                '[MVP acadêmico — sem validação clínica] ';

            const novoResumo = resumo.startsWith(prefixo)

                ? resumo

                : `${prefixo}${resumo}`.slice(0, 1000);

            const agora = new Date();

            const atualizacao = await Conteudo.updateOne(

                {

                    _id: artigo._id,

                    status: 'rascunho',

                    versao: artigo.versao,

                    updatedAt: artigo.updatedAt
                },

                {

                    $set: {

                        blocos,

                        resumo: novoResumo,

                        status: 'publicado',

                        revisadoPor: RESPONSAVEL,

                        revisadoEm: agora,

                        publicadoEm: agora
                    },

                    $inc: {

                        versao: 1
                    }
                },

                {

                    runValidators: true
                }
            );

            if (atualizacao.modifiedCount === 1) {

                resultado.publicados++;

                detalhes.push({

                    slug: artigo.slug,

                    resultado: 'Publicado para demonstração',

                    motivo: ''
                });

            } else {

                resultado.pendentes++;

                detalhes.push({

                    slug: artigo.slug,

                    resultado: 'Não atualizado',

                    motivo: 'Registro alterado durante a operação'
                });
            }
        }

        console.table(detalhes);

        console.table(resultado);

        if (!publicar) {

            console.log(
                '\nSimulação concluída. Nenhum artigo foi publicado.'
            );

            console.log(
                'Use --publicar para disponibilizar os artigos aptos.'
            );

        } else {

            console.log(
                '\nPublicação demonstrativa concluída.'
            );
        }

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