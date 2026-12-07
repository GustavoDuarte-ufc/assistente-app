const fs = require('fs');
const path = require('path');

const arquivo = path.resolve(
    __dirname,
    '../data/orientacoes/conteudos.json'
);

const FONTE = 'guia-cuidados-pessoa-idosa';

function artigo(
    slug,
    categoria,
    titulo,
    paginas,
    secao,
    introducao,
    orientacoes,
    alerta,
    palavrasChave
) {
    return {
        slug,
        categoria,
        titulo,
        resumo: introducao,
        tipo: 'artigo',

        blocos: [
            {
                tipo: 'paragrafo',
                texto: introducao
            },
            {
                tipo: 'titulo',
                texto: 'Cuidados no dia a dia'
            },
            {
                tipo: 'lista',
                itens: orientacoes
            },
            {
                tipo: 'alerta',
                texto: alerta
            }
        ],

        referencias: [
            {
                fonte: FONTE,
                paginas,
                secao
            }
        ],

        palavrasChave,
        tempoLeituraMinutos: 2,
        disponivelOffline: true,
        destaque: false,
        status: 'rascunho'
    };
}

const novosConteudos = [

    // ALIMENTAÇÃO

    artigo(
        'auxilio-refeicoes',
        'alimentacao',
        'Auxiliando durante as refeições',
        [40, 41, 42],
        '2.3.5 Alimentação e hidratação',
        'O auxílio durante as refeições deve respeitar as capacidades e preferências da pessoa idosa.',
        [
            'Organize um ambiente tranquilo.',
            'Respeite o ritmo da pessoa.',
            'Incentive a alimentação independente quando possível.',
            'Observe dificuldades durante as refeições.'
        ],
        'Não force a alimentação. Dificuldades persistentes precisam de avaliação profissional.',
        ['alimentação', 'refeições', 'autonomia']
    ),

    artigo(
        'dificuldades-degluticao',
        'alimentacao',
        'Dificuldades para engolir',
        [40, 41, 42],
        '2.3.5 Alimentação e hidratação',
        'Alterações na capacidade de engolir podem comprometer a segurança da alimentação.',
        [
            'Observe episódios de tosse durante as refeições.',
            'Comunique dificuldades para engolir.',
            'Siga as orientações da equipe de saúde sobre alimentação.'
        ],
        'Não altere a consistência dos alimentos por conta própria. Em caso de engasgo grave, acione o SAMU pelo 192.',
        ['deglutição', 'engasgo', 'alimentação']
    ),

    // HIDRATAÇÃO

    artigo(
        'sinais-desidratacao',
        'hidratacao',
        'Atenção aos sinais de desidratação',
        [40, 41, 42],
        '2.3.5 Alimentação e hidratação',
        'A hidratação adequada merece atenção especial durante o envelhecimento.',
        [
            'Observe mudanças no consumo de líquidos.',
            'Preste atenção à redução da quantidade de urina.',
            'Comunique fraqueza ou alterações no estado habitual.',
            'Respeite as restrições de líquidos prescritas.'
        ],
        'Confusão súbita, desmaio ou alteração importante de consciência exigem atendimento imediato.',
        ['hidratação', 'desidratação', 'água']
    ),

    // HIGIENE

    artigo(
        'auxilio-banho',
        'higiene',
        'Auxiliando durante o banho',
        [93, 94, 95],
        '3.3 e 3.4 Privacidade e segurança',
        'O banho deve proporcionar higiene, conforto e segurança, preservando a intimidade.',
        [
            'Organize os materiais antes de começar.',
            'Verifique se a temperatura da água está confortável.',
            'Respeite a privacidade.',
            'Ofereça auxílio conforme a necessidade.'
        ],
        'Pessoas com dificuldade de equilíbrio podem precisar de avaliação e adaptações específicas.',
        ['banho', 'higiene', 'privacidade']
    ),

    artigo(
        'saude-bucal',
        'higiene',
        'Cuidados com a saúde bucal',
        [54, 55],
        '2.3.11 Cuidados com a saúde bucal',
        'A saúde da boca contribui para o conforto, a alimentação e a qualidade de vida.',
        [
            'Incentive a higiene bucal regular.',
            'Auxilie quando houver dificuldade.',
            'Mantenha o acompanhamento odontológico.',
            'Observe feridas, dores e alterações na boca.'
        ],
        'Dores persistentes ou dificuldades para mastigar precisam de avaliação odontológica.',
        ['boca', 'dentes', 'higiene']
    ),

    artigo(
        'higiene-intima',
        'higiene',
        'Cuidados com a higiene íntima',
        [46, 47, 48, 49],
        '2.3.8 Incontinências urinárias e intestinais',
        'A higiene íntima deve ser realizada com respeito, delicadeza e atenção ao conforto.',
        [
            'Preserve a intimidade durante os cuidados.',
            'Realize a higiene quando necessário.',
            'Mantenha roupas e materiais de higiene limpos.',
            'Observe alterações na pele.'
        ],
        'Dor, feridas ou alterações urinárias devem ser comunicadas à equipe de saúde.',
        ['higiene íntima', 'incontinência', 'conforto']
    ),

    // MOBILIDADE

    artigo(
        'autonomia-mobilidade',
        'mobilidade',
        'Incentivando a independência',
        [109, 110],
        '3.5.4 Perda de independência e autonomia',
        'A participação nas atividades cotidianas ajuda a preservar a independência.',
        [
            'Incentive atividades compatíveis com as capacidades da pessoa.',
            'Ofereça ajuda somente quando necessária.',
            'Respeite suas escolhas e seu ritmo.',
            'Valorize pequenas conquistas.'
        ],
        'As atividades devem respeitar as limitações individuais e as orientações profissionais.',
        ['autonomia', 'independência', 'mobilidade']
    ),

    artigo(
        'auxilio-locomocao',
        'mobilidade',
        'Auxiliando na locomoção',
        [109, 110, 119, 120],
        '3.5.4 e 3.7 Mobilidade e tecnologia assistiva',
        'O auxílio na locomoção deve considerar a segurança da pessoa idosa e do cuidador.',
        [
            'Mantenha os caminhos livres de obstáculos.',
            'Respeite o ritmo de deslocamento.',
            'Utilize os recursos de apoio prescritos.',
            'Solicite orientação sobre técnicas de transferência.'
        ],
        'Não tente levantar ou transferir sozinho uma pessoa quando não houver condições seguras.',
        ['locomoção', 'mobilidade', 'transferência']
    ),

    // PREVENÇÃO DE QUEDAS

    artigo(
        'fatores-risco-quedas',
        'prevencao-quedas',
        'Identificando riscos de quedas',
        [43, 44],
        '2.3.6 Prevenção de quedas',
        'As quedas podem estar relacionadas ao ambiente, à saúde e às dificuldades de mobilidade.',
        [
            'Observe dificuldades de equilíbrio.',
            'Verifique a iluminação dos ambientes.',
            'Comunique episódios de tontura.',
            'Informe à equipe de saúde sobre quedas anteriores.'
        ],
        'Quedas recorrentes precisam de investigação profissional.',
        ['quedas', 'equilíbrio', 'prevenção']
    ),

    artigo(
        'cuidados-apos-queda',
        'prevencao-quedas',
        'Atenção após uma queda',
        [43, 44, 113, 114],
        'Prevenção de quedas e primeiros socorros',
        'Uma queda pode causar lesões mesmo quando não existem ferimentos visíveis.',
        [
            'Mantenha a calma.',
            'Observe se a pessoa está consciente.',
            'Não force a pessoa a se levantar.',
            'Comunique o ocorrido à equipe de saúde.'
        ],
        'Em caso de perda de consciência, dor intensa ou suspeita de lesão grave, acione o SAMU pelo 192 e siga as orientações recebidas.',
        ['queda', 'acidente', 'segurança']
    ),

    // SAÚDE COGNITIVA

    artigo(
        'alteracoes-cognitivas',
        'saude-cognitiva',
        'Observando alterações cognitivas',
        [103, 104, 105, 106],
        '3.5.3 Comportamento e perda de funções cognitivas',
        'Mudanças na memória, na atenção e no comportamento merecem acompanhamento.',
        [
            'Observe dificuldades em tarefas habituais.',
            'Mantenha uma comunicação respeitosa.',
            'Registre mudanças relevantes.',
            'Compartilhe as observações com a equipe de saúde.'
        ],
        'Confusão mental de início súbito exige avaliação imediata.',
        ['memória', 'cognição', 'comportamento']
    ),

    // SONO

    artigo(
        'rotina-sono',
        'sono',
        'Construindo uma rotina de sono',
        [45, 46],
        '2.3.7 Alterações no sono',
        'Uma rotina organizada pode favorecer o descanso e o bem-estar.',
        [
            'Procure manter horários regulares.',
            'Organize um ambiente confortável.',
            'Reduza ruídos durante o período de descanso.',
            'Incentive atividades diurnas adequadas.'
        ],
        'Não utilize medicamentos para dormir sem orientação profissional.',
        ['sono', 'descanso', 'rotina']
    ),

    artigo(
        'alteracoes-sono',
        'sono',
        'Observando alterações no sono',
        [45, 46],
        '2.3.7 Alterações no sono',
        'Mudanças persistentes na qualidade do sono podem interferir nas atividades diárias.',
        [
            'Observe dificuldades para adormecer.',
            'Registre despertares frequentes.',
            'Observe sonolência durante o dia.',
            'Comunique alterações persistentes.'
        ],
        'Não ajuste medicamentos por conta própria para tentar melhorar o sono.',
        ['sono', 'insônia', 'sonolência']
    ),

    // SAÚDE EMOCIONAL

    artigo(
        'convivencia-social',
        'saude-emocional',
        'Valorizando a convivência social',
        [22, 23, 138],
        'Envelhecimento saudável e rede de apoio',
        'As relações sociais podem contribuir para o bem-estar e a participação na comunidade.',
        [
            'Incentive contatos com pessoas queridas.',
            'Valorize atividades de interesse da pessoa.',
            'Respeite suas preferências sociais.',
            'Promova oportunidades de convivência.'
        ],
        'Não obrigue a pessoa a participar de atividades que não deseja.',
        ['convivência', 'família', 'socialização']
    ),

    artigo(
        'isolamento-social',
        'saude-emocional',
        'Atenção ao isolamento social',
        [100, 101, 138],
        'Transtornos de humor e rede de apoio',
        'A redução dos contatos sociais pode afetar o bem-estar emocional.',
        [
            'Observe mudanças na participação social.',
            'Converse sobre interesses e necessidades.',
            'Facilite contatos com familiares e amigos.',
            'Busque apoio quando necessário.'
        ],
        'O isolamento persistente acompanhado de sofrimento merece avaliação profissional.',
        ['isolamento', 'solidão', 'bem-estar']
    ),

    artigo(
        'alteracoes-humor',
        'saude-emocional',
        'Observando alterações de humor',
        [100, 101, 102],
        '3.5.2 Transtornos de humor e comportamento',
        'Mudanças emocionais precisam ser acolhidas e compreendidas.',
        [
            'Escute sem julgamentos.',
            'Observe mudanças no interesse pelas atividades.',
            'Comunique alterações persistentes de humor.',
            'Incentive a busca de apoio profissional.'
        ],
        'Manifestações de intenção suicida exigem atenção imediata e avaliação de urgência.',
        ['humor', 'saúde emocional', 'acolhimento']
    ),

    // SINAIS DE ALERTA

    artigo(
        'situacoes-emergencia',
        'sinais-alerta',
        'Reconhecendo situações de emergência',
        [50, 51, 52, 113, 114],
        'Primeiros socorros',
        'Algumas alterações de saúde exigem atendimento imediato.',
        [
            'Observe alterações importantes de consciência.',
            'Preste atenção à dificuldade intensa para respirar.',
            'Considere sinais súbitos como alteração da fala ou fraqueza de um lado do corpo.',
            'Mantenha os contatos de emergência acessíveis.'
        ],
        'Em uma emergência, ligue para o SAMU pelo 192. Não espere uma resposta pelo aplicativo.',
        ['emergência', 'samu', 'primeiros socorros']
    ),

    artigo(
        'alteracoes-respiratorias',
        'sinais-alerta',
        'Atenção às alterações respiratórias',
        [32, 33, 34, 35],
        '2.3.2 Alterações respiratórias',
        'Mudanças na respiração precisam ser observadas e comunicadas.',
        [
            'Observe o surgimento de falta de ar.',
            'Registre alterações respiratórias persistentes.',
            'Informe sintomas novos à equipe de saúde.',
            'Siga o plano de cuidado estabelecido.'
        ],
        'Dificuldade respiratória intensa ou súbita exige atendimento de emergência pelo 192.',
        ['respiração', 'falta de ar', 'alerta']
    ),

    artigo(
        'comunicacao-equipe-saude',
        'sinais-alerta',
        'Comunicando alterações à equipe de saúde',
        [85, 86, 121, 122],
        'Responsabilidades do cuidador e profissionais de saúde',
        'Informações organizadas ajudam os profissionais a compreender mudanças no estado de saúde.',
        [
            'Registre quando a alteração começou.',
            'Descreva os sintomas observados.',
            'Informe os medicamentos utilizados.',
            'Compartilhe informações relevantes com a equipe.'
        ],
        'O registro de um relatório não substitui o atendimento de emergência.',
        ['relatórios', 'sintomas', 'equipe de saúde']
    ),

    // AMBIENTE DOMICILIAR

    artigo(
        'acessibilidade-residencia',
        'ambiente-domiciliar',
        'Melhorando a acessibilidade da residência',
        [81, 82, 83],
        '2.9 Segurança no ambiente domiciliar',
        'Adaptações no ambiente podem favorecer a segurança e a independência.',
        [
            'Mantenha espaços de circulação livres.',
            'Organize objetos de uso frequente em locais acessíveis.',
            'Verifique a iluminação.',
            'Solicite orientação sobre adaptações necessárias.'
        ],
        'Adaptações estruturais e equipamentos de apoio devem ser adequados às necessidades individuais.',
        ['acessibilidade', 'residência', 'segurança']
    ),

    artigo(
        'organizacao-ambiente',
        'ambiente-domiciliar',
        'Organizando o ambiente de cuidado',
        [81, 82, 95, 96],
        'Segurança durante o cuidado',
        'Um ambiente organizado facilita as atividades diárias e reduz riscos.',
        [
            'Mantenha materiais de cuidado organizados.',
            'Evite obstáculos nas áreas de circulação.',
            'Armazene produtos perigosos de forma segura.',
            'Mantenha os contatos importantes acessíveis.'
        ],
        'A organização deve respeitar as preferências e a autonomia da pessoa idosa.',
        ['organização', 'casa', 'cuidado']
    ),

    // DIREITOS

    artigo(
        'prevencao-violencia',
        'direitos',
        'Prevenindo maus-tratos e violência',
        [76, 77, 78, 79, 80],
        '2.8 Maus-tratos e violência',
        'Toda pessoa idosa tem direito à dignidade, à proteção e ao respeito.',
        [
            'Esteja atento a sinais de negligência.',
            'Respeite a integridade física e emocional.',
            'Não normalize agressões ou humilhações.',
            'Busque ajuda diante de suspeitas de violência.'
        ],
        'Violações de direitos podem ser denunciadas pelo Disque 100. Em perigo imediato, ligue 190.',
        ['direitos', 'violência', 'proteção']
    )
];

function executar() {

    const existentes = JSON.parse(
        fs.readFileSync(arquivo, 'utf8')
    );

    if (!Array.isArray(existentes)) {
        throw new Error('Catálogo inválido.');
    }

    const mapa = new Map();

    for (const item of existentes) {

        if (mapa.has(item.slug)) {
            throw new Error(
                `Slug duplicado: ${item.slug}`
            );
        }

        mapa.set(item.slug, item);
    }

    let adicionados = 0;

    for (const conteudo of novosConteudos) {

        if (mapa.has(conteudo.slug)) {
            continue;
        }

        mapa.set(conteudo.slug, conteudo);

        adicionados++;
    }

    const catalogo = [...mapa.values()];

    const categorias = {};

    for (const conteudo of catalogo) {

        categorias[conteudo.categoria] =
            (categorias[conteudo.categoria] || 0) + 1;
    }

    const backup = `${arquivo}.bak`;

    fs.copyFileSync(arquivo, backup);

    const temporario = `${arquivo}.tmp`;

    fs.writeFileSync(
        temporario,
        JSON.stringify(catalogo, null, 4) + '\n',
        'utf8'
    );

    fs.renameSync(temporario, arquivo);

    console.table(categorias);

    console.log({
        anteriores: existentes.length,
        adicionados,
        artigos: catalogo.filter(
            item => item.tipo === 'artigo'
        ).length,
        videos: catalogo.filter(
            item => item.tipo === 'video'
        ).length,
        total: catalogo.length
    });

    console.log('Catálogo finalizado.');
}

try {

    executar();

} catch (erro) {

    console.error(
        'Erro ao finalizar catálogo:',
        erro.message
    );

    process.exitCode = 1;
}