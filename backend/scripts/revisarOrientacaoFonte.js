const path = require('path');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const mongoose = require('mongoose');

const conectarBanco = require(
    '../src/config/database'
);

const Fonte = require(
    '../src/models/OrientacaoFonte'
);

async function executar() {

    const [
        slug,
        autorizacao,
        licenca,
        credito
    ] = process.argv.slice(2);

    const autorizacoes = [
        'pendente',
        'somente-link',
        'reproducao-autorizada'
    ];

    if (
        !slug ||
        !autorizacoes.includes(autorizacao) ||
        !licenca?.trim() ||
        !credito?.trim()
    ) {

        console.error(
            'Uso: node scripts/revisarOrientacaoFonte.js ' +
            '<slug> <autorizacao> <licenca> <credito>'
        );

        process.exitCode = 1;
        return;
    }

    try {

        await conectarBanco();

        const fonte = await Fonte.findOne({
            slug
        });

        if (!fonte) {
            throw new Error('Fonte não encontrada.');
        }

        if (
            autorizacao === 'reproducao-autorizada' &&
            /não verificada|desconhecida/i.test(licenca)
        ) {

            throw new Error(
                'Verifique a licença antes de autorizar a reprodução.'
            );
        }

        fonte.usoAutorizado = autorizacao;

        fonte.licenca = licenca.trim();

        fonte.credito = credito.trim();

        fonte.verificadoEm =
            autorizacao === 'pendente'
                ? null
                : new Date();

        await fonte.save();

        console.log('Fonte atualizada:');

        console.log({
            slug: fonte.slug,
            usoAutorizado: fonte.usoAutorizado,
            verificadoEm: fonte.verificadoEm
        });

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