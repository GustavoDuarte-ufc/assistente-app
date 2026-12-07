const path = require('path');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const mongoose = require('mongoose');

const conectarBanco = require(
    '../src/config/database'
);

const Conteudo = require(
    '../src/models/OrientacaoConteudo'
);

const Fonte = require(
    '../src/models/OrientacaoFonte'
);

const Categoria = require(
    '../src/models/OrientacaoCategoria'
);

function urlValida(valor) {

    try {

        const url = new URL(valor);

        return (
            url.protocol === 'https:' &&
            !url.username &&
            !url.password
        );

    } catch {

        return false;
    }
}

async function validarPublicacao(conteudo) {

    const categoria = await Categoria.exists({
        _id: conteudo.categoriaId,
        ativo: true
    });

    if (!categoria) {

        throw new Error(
            'Categoria inexistente ou inativa.'
        );
    }

    if (!conteudo.referencias.length) {

        throw new Error(
            'O conteúdo precisa possuir referências.'
        );
    }

    const fontes = [];

    for (const referencia of conteudo.referencias) {

        const fonte = await Fonte.findById(
            referencia.fonteId
        );

        if (
            !fonte ||
            !fonte.ativo ||
            !fonte.verificadoEm ||
            fonte.usoAutorizado === 'pendente'
        ) {

            throw new Error(
                'Existe uma fonte pendente de revisão.'
            );
        }

        fontes.push(fonte);

        if (
            ['artigo', 'ilustrado'].includes(conteudo.tipo) &&
            fonte.tipo === 'pdf' &&
            !referencia.paginas.length
        ) {

            throw new Error(
                'Informe as páginas consultadas do PDF.'
            );
        }
    }

    if (
        ['artigo', 'ilustrado'].includes(conteudo.tipo) &&
        !conteudo.blocos.length
    ) {

        throw new Error(
            'O conteúdo não possui texto ou ilustrações.'
        );
    }

    if (
        ['video', 'curso'].includes(conteudo.tipo)
    ) {

        if (!urlValida(conteudo.urlExterna)) {

            throw new Error(
                'URL externa inválida.'
            );
        }

        if (
            !fontes.some(
                fonte => fonte.url === conteudo.urlExterna
            )
        ) {

            throw new Error(
                'A URL externa precisa corresponder à fonte revisada.'
            );
        }

        conteudo.disponivelOffline = false;
    }

    let quantidadeImagens = 0;

    for (const bloco of conteudo.blocos) {

        if (
            bloco.tipo === 'imagem' &&
            !bloco.imagemUrl
        ) {

            throw new Error(
                'Bloco de imagem sem URL.'
            );
        }

        if (!bloco.imagemUrl) {
            continue;
        }

        quantidadeImagens++;

        if (
            !urlValida(bloco.imagemUrl) ||
            !bloco.textoAlternativo?.trim() ||
            !bloco.credito?.trim() ||
            !bloco.fonteImagemId
        ) {

            throw new Error(
                'Imagem sem URL, descrição, fonte ou crédito válido.'
            );
        }

        const fonteImagem = await Fonte.findById(
            bloco.fonteImagemId
        );

        if (
            !fonteImagem ||
            !fonteImagem.ativo ||
            !fonteImagem.verificadoEm ||
            fonteImagem.usoAutorizado !==
                'reproducao-autorizada'
        ) {

            throw new Error(
                'A reprodução de uma imagem não foi autorizada.'
            );
        }
    }

    if (
        conteudo.tipo === 'ilustrado' &&
        quantidadeImagens === 0
    ) {

        throw new Error(
            'Orientação ilustrada sem imagens.'
        );
    }
}

async function executar() {

    const [
        slug,
        revisor,
        confirmacao
    ] = process.argv.slice(2);

    if (
        !slug ||
        !revisor?.trim() ||
        confirmacao !== '--confirmar-revisao'
    ) {

        console.error(
            'Uso: node scripts/publicarOrientacao.js ' +
            '<slug> "<nome do revisor>" --confirmar-revisao'
        );

        process.exitCode = 1;
        return;
    }

    try {

        await conectarBanco();

        const conteudo = await Conteudo.findOne({
            slug
        });

        if (!conteudo) {

            throw new Error(
                'Conteúdo não encontrado.'
            );
        }

        if (conteudo.status === 'publicado') {

            console.log(
                'O conteúdo já está publicado.'
            );

            return;
        }

        if (conteudo.status === 'arquivado') {

            throw new Error(
                'Conteúdo arquivado não pode ser publicado diretamente.'
            );
        }

        await validarPublicacao(conteudo);

        conteudo.status = 'publicado';

        conteudo.revisadoPor = revisor.trim();

        conteudo.revisadoEm = new Date();

        conteudo.publicadoEm = new Date();

        conteudo.versao += 1;

        await conteudo.save();

        console.log(
            'Conteúdo publicado com sucesso.'
        );

        console.log({
            id: String(conteudo._id),
            titulo: conteudo.titulo,
            status: conteudo.status,
            versao: conteudo.versao
        });

    } catch (erro) {

        console.error(
            'Erro na publicação:',
            erro.message
        );

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();
    }
}

executar();