function notFound(req, res) {

    return res.status(404).json({
        mensagem: 'Rota não encontrada.'
    });

}


function errorHandler(erro, req, res, next) {

    if (res.headersSent) {
        return next(erro);
    }

    // Requisição muito grande.

    if (
        erro.type === 'entity.too.large' ||
        erro.code === 'LIMIT_FILE_SIZE'
    ) {
        return res.status(413).json({
            mensagem:
                'O tamanho dos dados enviados excede o limite permitido.'
        });
    }

    // JSON inválido.

    if (erro.type === 'entity.parse.failed') {
        return res.status(400).json({
            mensagem: 'JSON inválido.'
        });
    }

    // Erros de upload.

    if (erro.name === 'MulterError') {
        return res.status(400).json({
            mensagem: 'Arquivo enviado inválido.'
        });
    }

    // Erros de validação.

    if (erro.name === 'ValidationError') {
        return res.status(400).json({
            mensagem: 'Dados inválidos.'
        });
    }

    // Identificadores inválidos.

    if (erro.name === 'CastError') {
        return res.status(400).json({
            mensagem: 'Identificador inválido.'
        });
    }

    // Registros duplicados.

    if (erro.code === 11000) {
        return res.status(409).json({
            mensagem: 'O registro já existe.'
        });
    }

    const mensagens = {
        400: 'Requisição inválida.',
        401: 'Autenticação necessária.',
        403: 'Acesso não autorizado.',
        404: 'Registro não encontrado.',
        405: 'Método não permitido.',
        409: 'Conflito ao realizar a operação.',
        410: 'Recurso indisponível ou expirado.',
        413: 'Dados enviados excedem o limite permitido.',
        415: 'Formato de dados não suportado.',
        422: 'Não foi possível processar os dados.',
        429: 'Muitas requisições.',
        502: 'Serviço externo indisponível.',
        503: 'Serviço temporariamente indisponível.',
        504: 'Tempo limite excedido.'
    };

    const status = Number(
        erro.status || erro.statusCode
    );

    if (Object.hasOwn(mensagens, status)) {
        return res.status(status).json({
            mensagem: mensagens[status]
        });
    }

    // Não registrar informações sensíveis.

    console.error('[API_ERROR]', {
        tipo: erro.name || 'Error',
        metodo: req.method,
        data: new Date().toISOString()
    });

    return res.status(500).json({
        mensagem: 'Erro interno do servidor.'
    });

}


// Exportação obrigatória dos middlewares.

module.exports = {
    notFound,
    errorHandler
};