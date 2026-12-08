const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function requisicao(
    endpoint,
    {
        method = 'GET',
        token,
        body
    } = {}
) {
    if (!API_URL) {
        throw new Error('URL da API não configurada.');
    }

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 15000);

    try {
        const headers = {
            Accept: 'application/json'
        };

        if (body !== undefined) {
            headers['Content-Type'] = 'application/json';
        }

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(
            `${API_URL.replace(/\/+$/, '')}${endpoint}`,
            {
                method,
                headers,
                body: body !== undefined
                    ? JSON.stringify(body)
                    : undefined,
                signal: controller.signal
            }
        );

        const dados = await response.json().catch(() => null);

        if (!response.ok) {
            const erro = new Error(
                dados?.mensagem ||
                'Não foi possível concluir a solicitação.'
            );

            erro.status = response.status;

            throw erro;
        }

        if (!dados) {
            throw new Error('Resposta inválida do servidor.');
        }

        return dados;

    } catch (erro) {
        if (erro.name === 'AbortError') {
            throw new Error(
                'Tempo de conexão excedido. Verifique o ambiente antes de tentar novamente.'
            );
        }

        if (erro instanceof TypeError) {
            throw new Error(
                'Não foi possível conectar ao servidor.'
            );
        }

        throw erro;

    } finally {
        clearTimeout(timeout);
    }
}