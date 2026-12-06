
import * as Network from 'expo-network';

import { requisicao } from './apiService';

import {
  substituirRegistrosLocais,
  listarRegistrosLocais,
  obterUltimaSincronizacao,
  limparRegistrosLocais,
} from './contactOfflineService';

const BASE = '/contatos-enderecos';

const sincronizacoesAtivas = new Map();

// VERIFICAR CONEXÃO

export async function verificarConexaoContatos() {
  try {
    const estado =
      await Network.getNetworkStateAsync();

    return (
      estado.isConnected === true &&
      estado.isInternetReachable !== false
    );

  } catch {
    return false;
  }
}

async function exigirConexao() {
  const conectado =
    await verificarConexaoContatos();

  if (!conectado) {
    throw new Error(
      'Conecte-se à internet para alterar os registros.'
    );
  }
}

// LISTAR REGISTROS REMOTOS

export async function listarRegistros(token) {
  return requisicao(BASE, {
    method: 'GET',
    token,
  });
}

// BUSCAR REGISTRO REMOTO

export async function buscarRegistro(token, id) {
  return requisicao(
    `${BASE}/${id}`,
    {
      method: 'GET',
      token,
    }
  ).then(dados => dados.registro);
}

// CADASTRAR

export async function cadastrarRegistro(
  token,
  body
) {
  await exigirConexao();

  const dados = await requisicao(BASE, {
    method: 'POST',
    token,
    body,
  });

  return dados.registro;
}

// EDITAR

export async function editarRegistro(
  token,
  id,
  body
) {
  await exigirConexao();

  const dados = await requisicao(
    `${BASE}/${id}`,
    {
      method: 'PATCH',
      token,
      body,
    }
  );

  return dados.registro;
}

// EXCLUIR

export async function excluirRegistro(
  token,
  id,
  versao
) {
  await exigirConexao();

  return requisicao(
    `${BASE}/${id}`,
    {
      method: 'DELETE',
      token,
      body: { versao },
    }
  );
}

// CONSULTAR DADOS DE SINCRONIZAÇÃO

export async function sincronizarRegistros(
  token
) {
  return requisicao(
    `${BASE}/sincronizacao`,
    {
      method: 'GET',
      token,
    }
  );
}

// ATUALIZAR CACHE LOCAL

async function executarSincronizacao(
  contexto,
  token
) {
  if (!token) {
    throw new Error(
      'Sessão indisponível.'
    );
  }

  const conectado =
    await verificarConexaoContatos();

  if (!conectado) {
    return {
      sincronizado: false,
      motivo: 'offline',
    };
  }

  let resposta;

  try {
    resposta = await sincronizarRegistros(
      token
    );

  } catch (erro) {

    // Não permite continuar utilizando o cache
    // quando o servidor rejeita o acesso.
    if (
      erro.status === 401 ||
      erro.status === 403
    ) {
      await limparRegistrosLocais(contexto);
    }

    throw erro;
  }

  const resultado =
    await substituirRegistrosLocais(
      contexto,
      resposta
    );

  return {
    sincronizado: true,
    ...resultado,
  };
}

// EVITAR SINCRONIZAÇÕES SIMULTÂNEAS

export async function atualizarContatos(
  contexto,
  token
) {
  if (
    !contexto?.usuarioId ||
    !contexto?.idosoId
  ) {
    throw new Error(
      'Ambiente de cuidado inválido.'
    );
  }

  const chave = JSON.stringify([
    String(contexto.usuarioId),
    String(contexto.idosoId),
  ]);

  const anterior =
    sincronizacoesAtivas.get(chave);

  if (anterior) {
    if (anterior.token === token) {
      return anterior.promessa;
    }

    // Aguarda a operação da sessão anterior
    // antes de iniciar outra sincronização.
    await anterior.promessa.catch(() => {});

    return atualizarContatos(
      contexto,
      token
    );
  }

  const promessa = executarSincronizacao(
    contexto,
    token
  );

  const operacao = {
    token,
    promessa,
  };

  sincronizacoesAtivas.set(
    chave,
    operacao
  );

  try {
    return await promessa;

  } finally {
    if (
      sincronizacoesAtivas.get(chave) ===
      operacao
    ) {
      sincronizacoesAtivas.delete(chave);
    }
  }
}

// CONSULTAR DADOS DISPONÍVEIS OFFLINE

export async function consultarContatosLocais(
  contexto
) {
  const registros =
    await listarRegistrosLocais(contexto);

  const sincronizadoEm =
    await obterUltimaSincronizacao(contexto);

  return {
    registros,
    sincronizadoEm,
  };
}
