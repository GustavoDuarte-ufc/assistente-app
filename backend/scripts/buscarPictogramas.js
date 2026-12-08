
const fs = require('fs');
const path = require('path');

const DIRETORIO = path.resolve(
    __dirname,
    '../data/orientacoes'
);

const ARQUIVO_CATALOGO = path.join(
    DIRETORIO,
    'ilustrados.json'
);

const ARQUIVO_RESULTADO = path.join(
    DIRETORIO,
    'pictogramasSelecionados.json'
);

const ARQUIVO_HTML = path.join(
    DIRETORIO,
    'conferenciaPictogramas.html'
);

const API = 'https://api.arasaac.org/api';

const CREDITOS =
    'Autor: Sergio Palao. ' +
    'Proprietário: Gobierno de Aragón (Espanha). ' +
    'Origem: ARASAAC (https://arasaac.org). ' +
    'Licença: CC BY-NC-SA.';

const TERMOS_ALTERNATIVOS = {

    'fruta': ['frutas', 'maçã'],

    'verdura': ['legumes', 'vegetais'],

    'comer': ['refeição', 'almoço'],

    'água': ['agua'],

    'copo': ['copo de água'],

    'beber': ['beber água'],

    'sabão': ['sabonete'],

    'lavar as mãos': [
        'lavar mãos',
        'lavar as maos',
        'lavagem das mãos'
    ],

    'toalha': ['toalha de mãos'],

    'medicamento': ['medicamentos', 'remédio'],

    'relógio': ['relógio de parede'],

    'calendário': ['calendario'],

    'caminhar': ['andar', 'passear'],

    'cadeira': ['sentar'],

    'andarilho': ['andador', 'andarilho'],

    'tapete': ['carpete'],

    'escada': ['escadas'],

    'luz': ['iluminação', 'lâmpada'],

    'ler': ['leitura', 'ler um livro'],

    'fotografia': ['foto', 'fotografias'],

    'puzzle': ['quebra-cabeça', 'puzzles'],

    'cama': ['camas'],

    'noite': ['anoitecer'],

    'dormir': ['sono'],

    'conversar': ['falar', 'conversa'],

    'família': ['familia'],

    'amigos': ['amigo', 'amizade'],

    'pele': ['pele humana'],

    'higiene': ['higiene pessoal', 'limpeza'],

    'telefone': ['telefonar', 'telemóvel'],

    'escrever': ['escrita', 'anotar'],

    'médico': ['medico', 'doutor'],

    'descansar': ['descanso', 'repousar'],

    'casa': ['residência', 'habitação'],

    'arrumar': ['organizar', 'arrumar a casa'],

    'porta': ['portas'],

    'respeito': ['respeitar'],

    'privacidade': ['intimidade'],

    'escolher': ['escolha', 'decidir']
};

const cacheBuscas = new Map();

function esperar(ms) {

    return new Promise(resolve =>
        setTimeout(resolve, ms)
    );
}

function normalizar(texto) {

    return String(texto || '')

        .normalize('NFD')

        .replace(/[\u0300-\u036f]/g, '')

        .toLowerCase()

        .replace(/\s+/g, ' ')

        .trim();
}

function lerJSON(arquivo) {

    return JSON.parse(

        fs.readFileSync(
            arquivo,
            'utf8'
        )
    );
}

function salvarJSON(arquivo, dados) {

    const temporario = `${arquivo}.tmp`;

    fs.writeFileSync(

        temporario,

        JSON.stringify(dados, null, 4),

        'utf8'
    );

    fs.renameSync(
        temporario,
        arquivo
    );
}

function gerarURL(id) {

    return (
        `https://static.arasaac.org/pictograms/` +
        `${id}/${id}_500.png`
    );
}

function escaparHTML(valor) {

    return String(valor ?? '')

        .replace(/&/g, '&amp;')

        .replace(/</g, '&lt;')

        .replace(/>/g, '&gt;')

        .replace(/"/g, '&quot;')

        .replace(/'/g, '&#39;');
}

async function requisitar(url) {

    let ultimoErro;

    for (let tentativa = 1; tentativa <= 3; tentativa++) {

        try {

            const resposta = await fetch(url, {

                signal: AbortSignal.timeout(15000)
            });

            if (
                resposta.status === 429 ||
                resposta.status >= 500
            ) {

                await resposta.body?.cancel();

                throw new Error(
                    `HTTP ${resposta.status}`
                );
            }

            return resposta;

        } catch (erro) {

            ultimoErro = erro;

            if (tentativa < 3) {

                await esperar(
                    tentativa * 1500
                );
            }
        }
    }

    throw ultimoErro;
}

async function buscarPictogramas(termo) {

    const chave = normalizar(termo);

    if (cacheBuscas.has(chave)) {

        return cacheBuscas.get(chave);
    }

    const url =
        `${API}/pictograms/pt/search/` +
        encodeURIComponent(termo);

    const resposta = await requisitar(url);

    if (resposta.status === 404) {

        await resposta.body?.cancel();

        cacheBuscas.set(chave, []);

        return [];
    }

    if (!resposta.ok) {

        await resposta.body?.cancel();

        throw new Error(
            `Erro ARASAAC: HTTP ${resposta.status}`
        );
    }

    const dados = await resposta.json();

    if (!Array.isArray(dados)) {

        return [];
    }

    const resultados = dados

        .filter(item =>

            Number.isInteger(item._id) &&
            item._id > 0

        )

        .map(item => ({

            id: item._id,

            palavras: (item.keywords || [])

                .map(p => p.keyword)

                .filter(p =>
                    typeof p === 'string'
                ),

            imagemUrl: gerarURL(item._id)
        }));

    cacheBuscas.set(
        chave,
        resultados
    );

    return resultados;
}

function calcularPontuacao(item, termo) {

    const procurado = normalizar(termo);

    const palavras = item.palavras.map(
        normalizar
    );

    // Prioriza correspondência exata.

    if (palavras.includes(procurado)) {

        return 100;
    }

    // Correspondência parcial por palavras completas.

    const correspondencia = palavras.some(
        palavra => {

            const partes = palavra.split(
                /[\s,;]+/
            );

            return partes.includes(procurado);
        }
    );

    if (correspondencia) {

        return 60;
    }

    return 0;
}

async function verificarImagem(url) {

    try {

        const resposta = await requisitar(url);

        const tipo = resposta.headers.get(
            'content-type'
        ) || '';

        const disponivel =

            resposta.ok &&

            tipo.startsWith('image/');

        await resposta.body?.cancel();

        return disponivel;

    } catch {

        return false;
    }
}

function selecaoValida(imagem) {

    return Boolean(

        imagem &&

        Number.isInteger(imagem.id) &&

        imagem.id > 0 &&

        imagem.imagemUrl === gerarURL(imagem.id) &&

        typeof imagem.textoAlternativo === 'string' &&

        imagem.textoAlternativo.trim()
    );
}

async function selecionarAutomaticamente(imagem) {

    const termos = [

        imagem.termo,

        ...(TERMOS_ALTERNATIVOS[
            imagem.termo
        ] || [])
    ];

    const termosUnicos = [
        ...new Set(termos)
    ];

    for (const termo of termosUnicos) {

        console.log(
            `  Pesquisando: ${termo}`
        );

        let resultados;

        try {

            resultados = await buscarPictogramas(
                termo
            );

        } catch (erro) {

            console.warn(
                `  Falha na busca: ${erro.message}`
            );

            continue;
        }

        const classificados = resultados

            .map(item => ({

                ...item,

                pontuacao: calcularPontuacao(
                    item,
                    termo
                )
            }))

            // Não seleciona resultados sem
            // correspondência com o termo.

            .filter(item =>
                item.pontuacao >= 60
            )

            .sort((a, b) =>
                b.pontuacao - a.pontuacao
            )

            .slice(0, 10);

        for (const item of classificados) {

            const disponivel =
                await verificarImagem(
                    item.imagemUrl
                );

            if (!disponivel) {

                continue;
            }

            return {

                termoOriginal: imagem.termo,

                termoPesquisado: termo,

                id: item.id,

                imagemUrl: item.imagemUrl,

                textoAlternativo:
                    imagem.descricao,

                credito: CREDITOS,

                palavrasChave:
                    item.palavras,

                pontuacao:
                    item.pontuacao,

                selecaoAutomatica: true,

                revisaoVisualPendente: true
            };
        }

        await esperar(250);
    }

    return null;
}

function gerarRelatorioHTML(
    catalogo,
    selecionados
) {

    let total = 0;

    let encontrados = 0;

    let pendentes = 0;

    let automaticos = 0;

    const secoes = catalogo.map(guia => {

        const imagens = guia.imagens.map(imagem => {

            total++;

            const selecionada =
                selecionados[guia.slug]?.[
                    imagem.termo
                ];

            if (!selecaoValida(selecionada)) {

                pendentes++;

                return `
                    <article class="imagem pendente">

                        <span class="status erro">
                            Não encontrado
                        </span>

                        <h3>
                            ${escaparHTML(imagem.termo)}
                        </h3>

                        <p>
                            Nenhum pictograma adequado
                            foi selecionado.
                        </p>

                    </article>
                `;
            }

            encontrados++;

            if (selecionada.selecaoAutomatica) {

                automaticos++;
            }

            const status =
                selecionada.selecaoAutomatica

                    ? 'Seleção automática — conferir'

                    : 'Seleção anterior preservada';

            return `
                <article class="imagem">

                    <span class="status">
                        ${escaparHTML(status)}
                    </span>

                    <img

                        src="${escaparHTML(
                            selecionada.imagemUrl
                        )}"

                        alt="${escaparHTML(
                            selecionada.textoAlternativo
                        )}"

                        loading="lazy"

                    >

                    <h3>
                        ${escaparHTML(imagem.termo)}
                    </h3>

                    <p>
                        ${escaparHTML(
                            selecionada.textoAlternativo
                        )}
                    </p>

                    <small>
                        ID: ${selecionada.id}
                    </small>

                    <small>
                        Busca: ${escaparHTML(
                            selecionada.termoPesquisado ||
                            imagem.termo
                        )}
                    </small>

                    <small>
                        Palavras-chave:
                        ${escaparHTML(
                            (selecionada.palavrasChave || [])
                                .join(', ') ||
                            'Seleção anterior'
                        )}
                    </small>

                    <a

                        href="${escaparHTML(
                            selecionada.imagemUrl
                        )}"

                        target="_blank"

                        rel="noopener noreferrer"

                    >
                        Abrir imagem original
                    </a>

                    <small class="credito">
                        ${escaparHTML(CREDITOS)}
                    </small>

                </article>
            `;

        }).join('');

        return `
            <section class="guia">

                <div class="guia-cabecalho">

                    <span class="categoria">
                        ${escaparHTML(guia.categoria)}
                    </span>

                    <h2>
                        ${escaparHTML(guia.titulo)}
                    </h2>

                </div>

                <div class="grid">

                    ${imagens}

                </div>

            </section>
        `;

    }).join('');

    const html = `
<!DOCTYPE html>
<html lang="pt-BR">

<head>

    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1"
    >

    <title>Conferência dos pictogramas</title>

    <style>

        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            background: #F3F7F5;
            color: #183B32;
            font-family: Arial, sans-serif;
            line-height: 1.5;
        }

        header {
            background: #205B4E;
            color: white;
            padding: 40px 24px;
        }

        header h1 {
            margin: 0 0 8px;
        }

        main {
            max-width: 1200px;
            margin: auto;
            padding: 24px;
        }

        .resumo {
            display: grid;
            grid-template-columns:
                repeat(auto-fit, minmax(140px, 1fr));
            gap: 16px;
            margin-bottom: 24px;
        }

        .indicador {
            background: white;
            border-radius: 14px;
            padding: 20px;
        }

        .indicador strong {
            display: block;
            font-size: 32px;
            color: #205B4E;
        }

        .aviso {
            background: #FFF4DC;
            border: 1px solid #E6CC91;
            padding: 18px;
            border-radius: 12px;
            margin-bottom: 24px;
        }

        .guia {
            background: white;
            border-radius: 18px;
            padding: 24px;
            margin-bottom: 24px;
        }

        .guia-cabecalho {
            margin-bottom: 20px;
        }

        .categoria {
            color: #526C61;
            font-size: 13px;
            text-transform: uppercase;
        }

        h2 {
            margin: 5px 0;
        }

        .grid {
            display: grid;
            grid-template-columns:
                repeat(auto-fit, minmax(220px, 1fr));
            gap: 16px;
        }

        .imagem {
            border: 1px solid #DCE8E1;
            border-radius: 12px;
            padding: 16px;
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .imagem img {
            width: 100%;
            height: 200px;
            object-fit: contain;
            background: #FFFFFF;
        }

        .imagem h3,
        .imagem p {
            margin: 0;
        }

        .imagem small {
            display: block;
            color: #526C61;
        }

        .imagem a {
            color: #205B4E;
            font-weight: bold;
        }

        .status {
            background: #E5F1EB;
            border-radius: 6px;
            padding: 6px 10px;
            font-size: 12px;
        }

        .pendente {
            border-color: #D99B9B;
        }

        .erro {
            background: #FDE8E8;
            color: #A12626;
        }

        .credito {
            font-size: 11px;
            border-top: 1px solid #E5F1EB;
            padding-top: 8px;
            margin-top: 8px;
        }

        footer {
            text-align: center;
            padding: 24px;
            color: #526C61;
            font-size: 13px;
        }

    </style>

</head>

<body>

    <header>

        <h1>Central de orientações</h1>

        <p>
            Conferência visual dos pictogramas ARASAAC
        </p>

    </header>

    <main>

        <div class="resumo">

            <div class="indicador">
                <strong>${catalogo.length}</strong>
                Guias ilustrados
            </div>

            <div class="indicador">
                <strong>${total}</strong>
                Imagens previstas
            </div>

            <div class="indicador">
                <strong>${encontrados}</strong>
                Imagens selecionadas
            </div>

            <div class="indicador">
                <strong>${pendentes}</strong>
                Pendências
            </div>

        </div>

        <div class="aviso">

            <strong>Conferência necessária</strong>

            <p>
                Verifique se cada imagem corresponde
                ao conceito e à descrição acessível.
                A seleção automática não garante
                adequação visual ou clínica.
            </p>

            <p>
                Seleções automáticas: ${automaticos}.
                Material destinado exclusivamente
                à demonstração do MVP acadêmico.
            </p>

        </div>

        ${secoes}

    </main>

    <footer>

        ${escaparHTML(CREDITOS)}

    </footer>

</body>

</html>
    `;

    fs.writeFileSync(

        ARQUIVO_HTML,

        html,

        'utf8'
    );

    return {

        total,

        encontrados,

        pendentes,

        automaticos
    };
}

async function executar() {

    try {

        const catalogo = lerJSON(
            ARQUIVO_CATALOGO
        );

        if (
            !Array.isArray(catalogo) ||
            catalogo.length !== 14
        ) {

            throw new Error(
                'O catálogo deve possuir 14 guias.'
            );
        }

        const selecionados = fs.existsSync(
            ARQUIVO_RESULTADO
        )

            ? lerJSON(ARQUIVO_RESULTADO)

            : {};

        let preservados = 0;

        let novos = 0;

        const total = catalogo.reduce(

            (soma, guia) =>
                soma + guia.imagens.length,

            0
        );

        let processados = 0;

        console.log(
            '\nIniciando seleção automática...'
        );

        console.log(
            `Total previsto: ${total} pictogramas`
        );

        for (const guia of catalogo) {

            console.log(
                '\n-----------------------------'
            );

            console.log(guia.titulo);

            console.log(
                '-----------------------------'
            );

            selecionados[guia.slug] ??= {};

            for (const imagem of guia.imagens) {

                processados++;

                console.log(
                    `\n[${processados}/${total}] ${imagem.termo}`
                );

                const existente =
                    selecionados[guia.slug][
                        imagem.termo
                    ];

                if (selecaoValida(existente)) {

                    preservados++;

                    console.log(
                        `  Preservado: ID ${existente.id}`
                    );

                    continue;
                }

                const selecionada =
                    await selecionarAutomaticamente(
                        imagem
                    );

                if (!selecionada) {

                    console.warn(
                        `  Pendente: ${imagem.termo}`
                    );

                    continue;
                }

                selecionados[guia.slug][imagem.termo] =
                    selecionada;

                salvarJSON(

                    ARQUIVO_RESULTADO,

                    selecionados
                );

                novos++;

                console.log(
                    `  Selecionado: ID ${selecionada.id}`
                );

                await esperar(250);
            }
        }

        salvarJSON(

            ARQUIVO_RESULTADO,

            selecionados
        );

        const relatorio = gerarRelatorioHTML(

            catalogo,

            selecionados
        );

        console.log(
            '\n============================='
        );

        console.log(
            'RESULTADO FINAL'
        );

        console.log(
            '============================='
        );

        console.table({

            guias: catalogo.length,

            total: relatorio.total,

            preservados,

            novos,

            selecionados:
                relatorio.encontrados,

            pendentes:
                relatorio.pendentes
        });

        console.log(
            '\nPágina de conferência gerada:'
        );

        console.log(
            ARQUIVO_HTML
        );

        if (relatorio.pendentes === 0) {

            console.log(
                '\nSeleção de pictogramas concluída!'
            );

            console.log(
                'Confira visualmente as imagens antes da publicação.'
            );

        } else {

            console.warn(
                '\nExistem pictogramas pendentes.'
            );

            console.warn(
                'Confira o relatório antes de importar os guias.'
            );

            process.exitCode = 1;
        }

    } catch (erro) {

        console.error(
            '\nErro:',
            erro.message
        );

        process.exitCode = 1;
    }
}

executar();
