const API_URL = process.env.EXPO_PUBLIC_API_URL;

async function enviarRequisicao(endpoint, dados) {

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 15000);

  try {

    const resposta = await fetch(
      `${API_URL}/auth/${endpoint}`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify(dados),

        signal: controller.signal
      }
    );

    const resultado = await resposta.json();

    if (!resposta.ok) {
      throw new Error(resultado.mensagem);
    }

    return resultado;

  } catch (erro) {

    if (erro.name === 'AbortError') {
      throw new Error('Tempo de conexão excedido.');
    }

    if (erro instanceof TypeError) {
      throw new Error('Não foi possível conectar ao servidor.');
    }

    throw erro;

  } finally {

    clearTimeout(timeout);

  }

}

export function login(email, senha) {

  return enviarRequisicao('login', {
    email,
    senha
  });

}

export function cadastrar(nome, email, senha) {

  return enviarRequisicao('register', {
    nome,
    email,
    senha
  });

}
