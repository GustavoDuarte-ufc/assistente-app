const service = require(
    '../services/orientacaoService'
);

const {
    validarId,
    validarFiltros,
    validarFavorito,
    validarProgresso
} = require(
    '../validators/orientacaoValidator'
);

function proteger(funcao) {

    return async (req, res) => {

        try {

            if (!req.usuario?._id) {

                return res.status(401).json({
                    mensagem: 'Usuário não autenticado.'
                });
            }

            return await funcao(req, res);

        } catch (erro) {

            if (
                erro.status === 400 ||
                erro.status === 404
            ) {

                return res.status(erro.status).json({
                    mensagem: erro.message
                });
            }

            console.error(
                'Erro nas orientações:',
                erro.name
            );

            return res.status(500).json({
                mensagem: 'Erro ao consultar orientações.'
            });
        }
    };
}

const listarCategorias = proteger(
    async (req, res) => {

        const categorias =
            await service.listarCategorias();

        return res.status(200).json({
            total: categorias.length,
            categorias
        });
    }
);

const listarConteudos = proteger(
    async (req, res) => {

        const filtros = validarFiltros(
            req.query
        );

        const resultado =
            await service.listarConteudos(
                req.usuario._id,
                filtros
            );

        return res.status(200).json(resultado);
    }
);

const buscarConteudo = proteger(
    async (req, res) => {

        const id = validarId(req.params.id);

        const conteudo =
            await service.buscarConteudo(
                req.usuario._id,
                id
            );

        return res.status(200).json({
            conteudo
        });
    }
);

const listarFavoritos = proteger(
    async (req, res) => {

        const conteudos =
            await service.listarFavoritos(
                req.usuario._id
            );

        return res.status(200).json({
            total: conteudos.length,
            conteudos
        });
    }
);

const definirFavorito = proteger(
    async (req, res) => {

        const id = validarId(req.params.id);

        const favorito = validarFavorito(
            req.body
        );

        const progresso =
            await service.definirFavorito(
                req.usuario._id,
                id,
                favorito
            );

        return res.status(200).json({
            mensagem: 'Favorito atualizado.',
            progresso
        });
    }
);

const registrarProgresso = proteger(
    async (req, res) => {

        const id = validarId(req.params.id);

        const percentual = validarProgresso(
            req.body
        );

        const progresso =
            await service.registrarProgresso(
                req.usuario._id,
                id,
                percentual
            );

        return res.status(200).json({
            mensagem: 'Progresso atualizado.',
            progresso
        });
    }
);

const sincronizar = proteger(
    async (req, res) => {

        const resultado =
            await service.sincronizar(
                req.usuario._id
            );

        return res.status(200).json(resultado);
    }
);

module.exports = {
    listarCategorias,
    listarConteudos,
    buscarConteudo,
    listarFavoritos,
    definirFavorito,
    registrarProgresso,
    sincronizar
};