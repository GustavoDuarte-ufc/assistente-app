const fs = require('fs');
const path = require('path');

const arquivo = path.resolve(
    __dirname,
    '../data/orientacoes/conteudos.json'
);

const FONTE = 'guia-cuidados-pessoa-idosa';

function artigo({
    slug,
    categoria,
    titulo,
    resumo,
    paginas,
    secao,
    introducao,
    orientacoes,
    alerta,
    palavrasChave
}) {
    return {
        slug,
        categoria,
        titulo,
        resumo,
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

    artigo({
        slug: 'uso-seguro-medicamentos',
        categoria: 'medicamentos',
        titulo: 'Uso seguro de medicamentos',
        resumo: 'Cuidados com o tratamento medicamentoso.',
        paginas: [53, 54],
        secao: '2.3.10 Uso concomitante de medicamentos',
        introducao:
            'O uso de vários medicamentos pode dificultar a organização do tratamento e aumentar o risco de interações.',
        orientacoes: [
            'Siga as prescrições médicas.',
            'Esclareça dúvidas sobre a finalidade de cada medicamento.',
            'Informe ao profissional de saúde os medicamentos utilizados.'
        ],
        alerta:
            'Não inicie, suspenda ou altere doses por conta própria.',
        palavrasChave: [
            'medicamentos', 'prescrição', 'segurança'
        ]
    }),

    artigo({
        slug: 'organizacao-medicamentos',
        categoria: 'medicamentos',
        titulo: 'Organizando os horários dos medicamentos',
        resumo: 'Recursos para auxiliar a rotina de tratamento.',
        paginas: [32, 54],
        secao: 'Uso e organização de medicamentos',
        introducao:
            'Diferentes horários de administração podem tornar o tratamento difícil de acompanhar.',
        orientacoes: [
            'Organize os horários conforme a prescrição.',
            'Utilize lembretes para auxiliar a rotina.',
            'Ofereça supervisão quando houver dificuldades de memória.'
        ],
        alerta:
            'Os lembretes do aplicativo não substituem a prescrição médica.',
        palavrasChave: [
            'agenda', 'horários', 'medicamentos'
        ]
    }),

    artigo({
        slug: 'efeitos-adversos-medicamentos',
        categoria: 'medicamentos',
        titulo: 'Observando possíveis efeitos adversos',
        resumo: 'A importância de comunicar novos sintomas.',
        paginas: [53, 54],
        secao: '2.3.10 Uso concomitante de medicamentos',
        introducao:
            'Um sintoma novo pode estar relacionado ao tratamento, inclusive quando o medicamento já é utilizado há bastante tempo.',
        orientacoes: [
            'Observe mudanças no estado de saúde.',
            'Comunique náuseas ou perda de apetite ao profissional responsável.',
            'Informe quando os sintomas começaram.'
        ],
        alerta:
            'Não interrompa o tratamento sem orientação profissional.',
        palavrasChave: [
            'sintomas', 'medicamentos', 'efeitos adversos'
        ]
    }),

    artigo({
        slug: 'comunicacao-pessoa-idosa',
        categoria: 'saude-cognitiva',
        titulo: 'Comunicação durante o cuidado',
        resumo: 'Entendendo as necessidades da pessoa idosa.',
        paginas: [89],
        secao: '3.2 Comunicação com a pessoa idosa',
        introducao:
            'Uma comunicação adequada ajuda a compreender necessidades e fortalece a relação entre a pessoa idosa e seu cuidador.',
        orientacoes: [
            'Observe expressões faciais e gestos.',
            'Preste atenção às necessidades manifestadas.',
            'Observe mudanças na maneira de se comunicar.'
        ],
        alerta:
            'Comunique alterações importantes à equipe de saúde.',
        palavrasChave: [
            'comunicação', 'escuta', 'cuidado'
        ]
    }),

    artigo({
        slug: 'estimulacao-memoria',
        categoria: 'saude-cognitiva',
        titulo: 'Atividades de estimulação cognitiva',
        resumo: 'Atividades que exercitam a atenção e a memória.',
        paginas: [108],
        secao: '3.5.3 Comportamento e perdas de funções cognitivas',
        introducao:
            'Atividades de leitura e música podem ajudar a exercitar habilidades cognitivas.',
        orientacoes: [
            'Escolha textos curtos de interesse da pessoa.',
            'Converse sobre as ideias principais da leitura.',
            'Utilize músicas conhecidas em atividades de atenção.'
        ],
        alerta:
            'Respeite as capacidades, os interesses e os limites da pessoa idosa.',
        palavrasChave: [
            'memória', 'atenção', 'cognição'
        ]
    }),

    artigo({
        slug: 'higiene-cuidados-pele',
        categoria: 'cuidados-pele',
        titulo: 'Higiene e hidratação da pele',
        resumo: 'Cuidados cotidianos com a pele da pessoa idosa.',
        paginas: [39, 112],
        secao: 'Alterações e cuidados com a pele',
        introducao:
            'Com o envelhecimento, a pele pode ficar mais ressecada e vulnerável a lesões.',
        orientacoes: [
            'Seque a pele delicadamente após o banho.',
            'Tenha atenção às dobras e aos espaços entre os dedos.',
            'Utilize hidratantes adequados às necessidades da pele.'
        ],
        alerta:
            'Evite produtos irritantes e receitas caseiras sobre feridas.',
        palavrasChave: [
            'pele', 'higiene', 'hidratação'
        ]
    }),

    artigo({
        slug: 'observacao-lesoes-pele',
        categoria: 'cuidados-pele',
        titulo: 'Observando alterações na pele',
        resumo: 'A importância da identificação precoce de lesões.',
        paginas: [112],
        secao: '3.5.5 Cuidados com a pele',
        introducao:
            'Pessoas com mobilidade reduzida ou dependência de cuidados precisam de atenção especial à integridade da pele.',
        orientacoes: [
            'Observe a pele durante os cuidados de higiene.',
            'Comunique o aparecimento de feridas.',
            'Siga as orientações da equipe de enfermagem.'
        ],
        alerta:
            'Não aplique medicamentos ou tratamentos caseiros em lesões sem orientação.',
        palavrasChave: [
            'pele', 'feridas', 'prevenção'
        ]
    }),

    artigo({
        slug: 'autocuidado-cuidador',
        categoria: 'cuidando-cuidador',
        titulo: 'Cuidar também de si',
        resumo: 'A importância da saúde de quem cuida.',
        paginas: [128, 129, 130],
        secao: '3.11 Por que é importante cuidar do cuidador?',
        introducao:
            'Preservar a saúde física, emocional e social do cuidador é fundamental para manter uma rotina de cuidado sustentável.',
        orientacoes: [
            'Reserve momentos para suas próprias necessidades.',
            'Mantenha contato com amigos e familiares.',
            'Compartilhe responsabilidades quando possível.'
        ],
        alerta:
            'O cansaço persistente merece atenção e apoio.',
        palavrasChave: [
            'autocuidado', 'descanso', 'bem-estar'
        ]
    }),

    artigo({
        slug: 'sobrecarga-cuidador',
        categoria: 'cuidando-cuidador',
        titulo: 'Reconhecendo a sobrecarga',
        resumo: 'Identifique quando a rotina de cuidado precisa de apoio.',
        paginas: [129, 130, 134],
        secao: '3.11 e 3.12 Autocuidado e busca de ajuda',
        introducao:
            'As responsabilidades do cuidado podem gerar desgaste físico e emocional.',
        orientacoes: [
            'Observe mudanças no sono e no apetite.',
            'Preste atenção ao cansaço e à irritabilidade persistentes.',
            'Converse com pessoas de confiança sobre suas dificuldades.',
            'Procure apoio profissional quando necessário.'
        ],
        alerta:
            'Não espere que a sobrecarga se torne insustentável para buscar ajuda.',
        palavrasChave: [
            'sobrecarga', 'estresse', 'cuidador'
        ]
    }),

    artigo({
        slug: 'rede-apoio-cuidador',
        categoria: 'cuidando-cuidador',
        titulo: 'Construindo uma rede de apoio',
        resumo: 'Compartilhando responsabilidades e buscando suporte.',
        paginas: [138, 142],
        secao: '4.1 e 4.3 Rede de apoio social',
        introducao:
            'Uma rede de apoio pode reunir familiares, amigos, vizinhos, profissionais e instituições.',
        orientacoes: [
            'Identifique pessoas que possam ajudar nas tarefas.',
            'Compartilhe responsabilidades do cuidado.',
            'Busque informações junto aos serviços de saúde.',
            'Considere participar de grupos de apoio.'
        ],
        alerta:
            'A rede de apoio deve respeitar as necessidades e a privacidade da pessoa cuidada.',
        palavrasChave: [
            'rede de apoio', 'família', 'equipe'
        ]
    }),

    artigo({
        slug: 'privacidade-pessoa-idosa',
        categoria: 'direitos',
        titulo: 'Respeito e privacidade',
        resumo: 'Preservando a identidade e a dignidade.',
        paginas: [93, 95],
        secao: '3.3 Respeito e privacidade',
        introducao:
            'A necessidade de auxílio não elimina o direito da pessoa idosa ao respeito, à identidade e à privacidade.',
        orientacoes: [
            'Respeite suas preferências.',
            'Valorize sua história de vida.',
            'Incentive sua participação nas decisões.',
            'Preserve sua intimidade durante os cuidados.'
        ],
        alerta:
            'A dependência física não significa necessariamente perda da autonomia.',
        palavrasChave: [
            'privacidade', 'respeito', 'dignidade'
        ]
    }),

    artigo({
        slug: 'tecnologia-assistiva',
        categoria: 'mobilidade',
        titulo: 'Recursos de tecnologia assistiva',
        resumo: 'Recursos que favorecem a independência.',
        paginas: [45, 119],
        secao: '3.7 Tecnologia assistiva',
        introducao:
            'A tecnologia assistiva reúne recursos e estratégias que facilitam a participação nas atividades cotidianas.',
        orientacoes: [
            'Identifique dificuldades nas atividades diárias.',
            'Converse com profissionais sobre recursos de apoio.',
            'Busque orientação para a escolha de bengalas, muletas e outros equipamentos.'
        ],
        alerta:
            'Equipamentos inadequados podem aumentar o risco de acidentes.',
        palavrasChave: [
            'mobilidade', 'acessibilidade', 'tecnologia assistiva'
        ]
    })
];

function executar() {

    const existentes = JSON.parse(
        fs.readFileSync(arquivo, 'utf8')
    );

    const mapa = new Map(
        existentes.map(item => [item.slug, item])
    );

    let adicionados = 0;

    for (const conteudo of novosConteudos) {

        if (mapa.has(conteudo.slug)) {
            continue;
        }

        mapa.set(conteudo.slug, conteudo);

        adicionados++;
    }

    const catalogo = [...mapa.values()];

    fs.writeFileSync(
        arquivo,
        JSON.stringify(catalogo, null, 4) + '\n',
        'utf8'
    );

    console.log({
        anteriores: existentes.length,
        adicionados,
        total: catalogo.length
    });

    console.log('Catálogo atualizado com sucesso.');
}

executar();