const Categoria = require(
    '../models/OrientacaoCategoria'
);

const Conteudo = require(
    '../models/OrientacaoConteudo'
);

const Progresso = require(
    '../models/OrientacaoProgresso'
);

const Fonte = require(
    '../models/OrientacaoFonte'
);

function escaparRegex(texto) {

    return texto.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
    );
}

function serializar(documento) {

    if (!documento) {
        return null;
    }

    const {
        _id,
        ...dados
    } = documento;

    return {
        id: String(_id),
        ...dados
    };
}

function erroNaoEncontrado() {

    const erro = new Error(
        'Conteúdo não encontrado.'
    );

    erro.status = 404;

    return erro;
}

async function filtroPublicacao() {

    const categorias = await Categoria
        .find({ ativo: true })
        .select('_id')
        .lean();

    const fontes = await Fonte.find({
        ativo: true,
        verificadoEm: { $ne: null },
        usoAutorizado: {
            $in: [
                'somente-link',
                'reproducao-autorizada'
            ]
        }
    }).select('_id').lean();

    const fontesReproducao = await Fonte.find({
        ativo: true,
        verificadoEm: { $ne: null },
        usoAutorizado: 'reproducao-autorizada'
    }).select('_id').lean();

    return {
        status: 'publicado',

        revisadoPor: {
            $type: 'string',
            $ne: ''
        },

        revisadoEm: {
            $ne: null
        },

        publicadoEm: {
            $lte: new Date()
        },

        categoriaId: {
            $in: categorias.map(item => item._id)
        },

        'referencias.0': {
            $exists: true
        },

        referencias: {
            $not: {
                $elemMatch: {
                    fonteId: {
                        $nin: fontes.map(item => item._id)
                    }
                }
            }
        },

        blocos: {
            $not: {
                $elemMatch: {
                    imagemUrl: {
                        $nin: ['', null]
                    },
                    fonteImagemId: {
                        $nin: fontesReproducao.map(
                            item => item._id
                        )
                    }
                }
            }
        }
    };
}

async function listarCategorias() {

    const categorias = await Categoria.find({
        ativo: true
    })
        .sort({ ordem: 1, nome: 1 })
        .lean();

    return categorias.map(serializar);
}

async function obterProgresso(usuarioId, ids) {

    const registros = await Progresso.find({
        usuarioId,
        conteudoId: { $in: ids }
    }).lean();

    return new Map(
        registros.map(item => [
            String(item.conteudoId),
            item
        ])
    );
}

function anexarProgresso(conteudo, mapa) {

    const progresso = mapa.get(
        String(conteudo._id)
    );

    return {
        ...serializar(conteudo),

        favorito: progresso?.favorito ?? false,

        visualizado: progresso?.visualizado ?? false,

        concluido: progresso?.concluido ?? false,

        progressoPercentual:
            progresso?.progressoPercentual ?? 0
    };
}

async function listarConteudos(usuarioId, filtros) {

    const consulta = await filtroPublicacao();

    if (filtros.categoria) {

        const categoria = await Categoria.findOne({
            slug: filtros.categoria,
            ativo: true
        }).lean();

        if (!categoria) {
            return {
                pagina: filtros.pagina,
                limite: filtros.limite,
                total: 0,
                conteudos: []
            };
        }

        consulta.categoriaId = categoria._id;
    }

    if (filtros.tipo) {
        consulta.tipo = filtros.tipo;
    }

    if (filtros.destaque !== undefined) {
        consulta.destaque = filtros.destaque;
    }

    if (filtros.busca) {

        const regex = new RegExp(
            escaparRegex(filtros.busca),
            'i'
        );

        consulta.$or = [
            { titulo: regex },
            { resumo: regex },
            { palavrasChave: regex }
        ];
    }

    const [total, conteudos] = await Promise.all([

        Conteudo.countDocuments(consulta),

        Conteudo.find(consulta)
            .select('-blocos -revisadoPor')
            .sort({
                destaque: -1,
                publicadoEm: -1,
                _id: -1
            })
            .skip(
                (filtros.pagina - 1) *
                filtros.limite
            )
            .limit(filtros.limite)
            .lean()
    ]);

    const mapa = await obterProgresso(
        usuarioId,
        conteudos.map(item => item._id)
    );

    return {
        pagina: filtros.pagina,
        limite: filtros.limite,
        total,
        conteudos: conteudos.map(
            item => anexarProgresso(item, mapa)
        )
    };
}

async function buscarConteudo(usuarioId, id) {

    const consulta = await filtroPublicacao();

    const conteudo = await Conteudo.findOne({
        ...consulta,
        _id: id
    })
        .select('-revisadoPor')
        .populate('referencias.fonteId')
        .populate('blocos.fonteImagemId')
        .lean();

    if (!conteudo) {
        throw erroNaoEncontrado();
    }

    const mapa = await obterProgresso(
        usuarioId,
        [conteudo._id]
    );

    return anexarProgresso(conteudo, mapa);
}

async function listarFavoritos(usuarioId) {

    const favoritos = await Progresso.find({
        usuarioId,
        favorito: true
    }).lean();

    const consulta = await filtroPublicacao();

    const conteudos = await Conteudo.find({
        ...consulta,

        _id: {
            $in: favoritos.map(
                item => item.conteudoId
            )
        }
    })
        .select('-blocos -revisadoPor')
        .sort({ titulo: 1, _id: 1 })
        .lean();

    const mapa = new Map(
        favoritos.map(item => [
            String(item.conteudoId),
            item
        ])
    );

    return conteudos.map(
        item => anexarProgresso(item, mapa)
    );
}

async function garantirConteudoPublicado(id) {

    const consulta = await filtroPublicacao();

    const existe = await Conteudo.exists({
        ...consulta,
        _id: id
    });

    if (!existe) {
        throw erroNaoEncontrado();
    }
}

async function atualizarProgressoIndividual(
    usuarioId,
    conteudoId,
    alteracoes
) {

    const filtro = {
        usuarioId,
        conteudoId
    };

    const opcoes = {
        upsert: true,
        new: true,
        runValidators: true
    };

    try {

        return await Progresso.findOneAndUpdate(
            filtro,
            { $set: alteracoes },
            opcoes
        ).lean();

    } catch (erro) {

        if (erro.code !== 11000) {
            throw erro;
        }

        return Progresso.findOneAndUpdate(
            filtro,
            { $set: alteracoes },
            {
                new: true,
                runValidators: true
            }
        ).lean();
    }
}

async function definirFavorito(
    usuarioId,
    conteudoId,
    favorito
) {

    await garantirConteudoPublicado(conteudoId);

    const progresso =
        await atualizarProgressoIndividual(
            usuarioId,
            conteudoId,
            { favorito }
        );

    return serializar(progresso);
}

async function registrarProgresso(
    usuarioId,
    conteudoId,
    percentual
) {

    await garantirConteudoPublicado(conteudoId);

    const progresso =
        await atualizarProgressoIndividual(
            usuarioId,
            conteudoId,
            {
                visualizado: true,
                concluido: percentual === 100,
                progressoPercentual: percentual,
                ultimaVisualizacaoEm: new Date()
            }
        );

    return serializar(progresso);
}

async function sincronizar(usuarioId) {

    const consulta = await filtroPublicacao();

    const [
        categorias,
        conteudos,
        fontes
    ] = await Promise.all([

        listarCategorias(),

        Conteudo.find(consulta)
            .select('-revisadoPor')
            .sort({ _id: 1 })
            .lean(),

        Fonte.find({
            ativo: true,
            verificadoEm: { $ne: null },
            usoAutorizado: {
                $ne: 'pendente'
            }
        }).lean()
    ]);

    const mapa = await obterProgresso(
        usuarioId,
        conteudos.map(item => item._id)
    );

    return {
        usuarioId: String(usuarioId),

        sincronizadoEm: new Date().toISOString(),

        categorias,

        fontes: fontes.map(serializar),

        conteudos: conteudos.map(item => {

            const registro = anexarProgresso(
                item,
                mapa
            );

            if (!registro.disponivelOffline) {
                registro.blocos = [];
            }

            return registro;
        })
    };
}

module.exports = {
    listarCategorias,
    listarConteudos,
    buscarConteudo,
    listarFavoritos,
    definirFavorito,
    registrarProgresso,
    sincronizar
};