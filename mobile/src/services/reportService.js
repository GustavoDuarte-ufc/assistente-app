
import { fetch } from 'expo/fetch';
import { File } from 'expo-file-system';

import { requisicao } from './apiService';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

const BASE = '/relatorios';

const LIMITE_AUDIO = 20 * 1024 * 1024;

async function processar(
  endpoint,
  token,
  body,
  multipart = false
) {
  if (!API_URL) {
    throw new Error('URL da API não configurada.');
  }

  if (!token) {
    throw new Error('Sessão inválida. Faça login novamente.');
  }

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 270000);

  try {
    const headers = {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    };

    if (!multipart) {
      headers['Content-Type'] = 'application/json';
    }

    const url =
      `${API_URL.replace(/\/+$/, '')}${BASE}${endpoint}`;

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: multipart
        ? body
        : JSON.stringify(body),
      signal: controller.signal,
    });

    const dados = await response.json().catch(() => null);

    if (!response.ok) {
      const erro = new Error(
        dados?.mensagem ||
        `Não foi possível processar o relato. HTTP ${response.status}.`
      );

      erro.status = response.status;

      throw erro;
    }

    if (!dados?.relatorio) {
      throw new Error(
        'Resposta inválida do agente de IA.'
      );
    }

    return dados.relatorio;

  } catch (erro) {
    if (erro.name === 'AbortError') {
      throw new Error(
        'O processamento excedeu o tempo limite.'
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

export function processarTexto(token, relato) {
  if (
    typeof relato !== 'string' ||
    !relato.trim()
  ) {
    throw new Error('Digite um relato válido.');
  }

  return processar(
    '/texto',
    token,
    {
      relato: relato.trim(),
    }
  );
}

export async function processarAudio(token, uri) {
  if (!uri) {
    throw new Error(
      'Nenhuma gravação foi encontrada.'
    );
  }

  const arquivo = new File(uri);

  if (!arquivo.exists) {
    throw new Error(
      'O arquivo de áudio não foi encontrado.'
    );
  }

  if (!arquivo.size) {
    throw new Error(
      'O arquivo de áudio está vazio.'
    );
  }

  if (arquivo.size > LIMITE_AUDIO) {
    throw new Error(
      'O áudio não pode ultrapassar 20 MB.'
    );
  }

  const formulario = new FormData();

  formulario.append('file', arquivo);

  return processar(
    '/audio',
    token,
    formulario,
    true
  );
}

export async function listarRelatorios(
  token,
  pagina = 1
) {
  return requisicao(
    `${BASE}?pagina=${pagina}`,
    {
      method: 'GET',
      token,
    }
  );
}

export async function buscarRelatorio(token, id) {
  const dados = await requisicao(
    `${BASE}/${id}`,
    {
      method: 'GET',
      token,
    }
  );

  return dados.relatorio;
}

export function salvarRelatorio(token, body) {
  return requisicao(BASE, {
    method: 'POST',
    token,
    body,
  });
}

export function editarRelatorio(token, id, body) {
  return requisicao(`${BASE}/${id}`, {
    method: 'PATCH',
    token,
    body,
  });
}

export function excluirRelatorio(
  token,
  id,
  versao
) {
  return requisicao(`${BASE}/${id}`, {
    method: 'DELETE',
    token,
    body: {
      versao,
    },
  });
}
