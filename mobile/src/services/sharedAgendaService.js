import {
  cadastrarCompartilhado,
  editarCompartilhado,
  excluirCompartilhado,
  listarCompartilhados,
} from '../repositories/sharedMedicationRepository';

import { requisicao } from './apiService';

import * as Network from 'expo-network';

import {
  escopo,
  validarClientId
} from '../validators/sharedMedicationValidator';

import {
  importarMedicamentosLocais
} from '../repositories/legacyImportRepository';

import {
  reaplicarVersaoLocal,
  validarRemoto
} from '../repositories/sharedSyncRepository';

import {
  definirLembrete,
  listarPreferencias,
} from '../repositories/reminderPreferenceRepository';

import {
  aceitarVersaoServidor,
} from '../repositories/sharedSyncRepository';

import {
  sincronizarAgenda,
} from './sharedMedicationSync';

import {
  reconciliarLembretes,
  solicitarPermissaoLembretes,
} from './sharedReminderService';

import {
  obterValidadorSessao,
} from './reminderSessionService';


export async function atualizarLembretes(
  ctx,
  sessaoAtiva = obterValidadorSessao(ctx.usuarioId)
) {
  if (!sessaoAtiva()) return;

  return reconciliarLembretes(
    ctx,
    sessaoAtiva
  );
}


async function atualizarLembretesComSeguranca(
  ctx,
  sessaoAtiva
) {
  try {
    await atualizarLembretes(
      ctx,
      sessaoAtiva
    );
  } catch (error) {
    console.warn(
      'Falha ao atualizar lembretes:',
      error.message
    );
  }
}


export async function carregarAgenda(ctx) {
  const medicamentos =
    await listarCompartilhados(ctx);

  const preferencias =
    await listarPreferencias(ctx);

  const mapaPreferencias = new Map(
    preferencias.map(item => [
      item.client_id,
      Boolean(item.ativo),
    ])
  );

  return medicamentos.map(medicamento => ({
    ...medicamento,

    lembreteAtivo:
      mapaPreferencias.get(
        medicamento.client_id
      ) ?? true,
  }));
}


export async function cadastrarMedicamentoCompartilhado(
  ctx,
  clientId,
  dados
) {
  const sessaoAtiva =
    obterValidadorSessao(ctx.usuarioId);

  const resultado = await cadastrarCompartilhado(
    ctx,
    clientId,
    dados
  );

  try {
    if (!sessaoAtiva()) {
      return resultado;
    }

    const permissao =
      await solicitarPermissaoLembretes();

    if (permissao && sessaoAtiva()) {
      await definirLembrete(
        ctx,
        clientId,
        true
      );

      await atualizarLembretes(
        ctx,
        sessaoAtiva
      );
    }

  } catch (error) {
    console.warn(
      'Não foi possível ativar o lembrete:',
      error.message
    );
  }

  return resultado;
}


export async function editarMedicamentoCompartilhado(
  ctx,
  clientId,
  dados
) {
  const sessaoAtiva =
    obterValidadorSessao(ctx.usuarioId);

  const resultado = await editarCompartilhado(
    ctx,
    clientId,
    dados
  );

  await atualizarLembretesComSeguranca(
    ctx,
    sessaoAtiva
  );

  return resultado;
}


export async function excluirMedicamentoCompartilhado(
  ctx,
  clientId
) {
  const sessaoAtiva =
    obterValidadorSessao(ctx.usuarioId);

  const resultado = await excluirCompartilhado(
    ctx,
    clientId
  );

  await atualizarLembretesComSeguranca(
    ctx,
    sessaoAtiva
  );

  return resultado;
}


export async function alterarPreferenciaLembrete(
  ctx,
  clientId,
  ativo
) {
  const sessaoAtiva =
    obterValidadorSessao(ctx.usuarioId);

  if (!sessaoAtiva()) {
    throw new Error('Sessão indisponível.');
  }

  if (ativo) {
    const permissao =
      await solicitarPermissaoLembretes();

    if (!permissao) {
      throw new Error(
        'Autorize as notificações nas configurações do dispositivo.'
      );
    }
  }

  if (!sessaoAtiva()) {
    throw new Error('Sessão encerrada.');
  }

  await definirLembrete(
    ctx,
    clientId,
    ativo
  );

  await atualizarLembretes(
    ctx,
    sessaoAtiva
  );
}


export async function atualizarAgenda(
  ctx,
  token,
  sessaoAtiva = () => true
) {
  const sessaoLembretes =
    obterValidadorSessao(ctx.usuarioId);

  const ativa = () =>
    sessaoAtiva() && sessaoLembretes();

  const resultado = await sincronizarAgenda(
    ctx,
    token,
    ativa
  );

  await atualizarLembretesComSeguranca(
    ctx,
    ativa
  );

  return resultado;
}


async function verificarResolucao(ctx, token) {
  escopo(ctx, true);

  const sessaoAtiva =
    obterValidadorSessao(ctx.usuarioId);

  if (!token || !sessaoAtiva()) {
    throw Error('Sessão indisponível.');
  }

  const rede = await Network.getNetworkStateAsync();

  if (
    rede.isConnected !== true ||
    rede.isInternetReachable === false
  ) {
    throw Error(
      'Conecte-se à internet para resolver o conflito.'
    );
  }

  return sessaoAtiva;
}


export async function consultarConflito(
  ctx,
  token,
  medicamento
) {
  const sessaoAtiva =
    await verificarResolucao(ctx, token);

  const clientId =
    validarClientId(medicamento.client_id);

  const locais = await listarCompartilhados(ctx);

  const local = locais.find(
    item => item.client_id === clientId
  );

  if (local?.estado !== 'conflito') {
    throw Error('Conflito indisponível.');
  }

  let remoto;

  if (local.servidor_id) {
    const resposta = await requisicao(
      `/medicamentos/${local.servidor_id}`,
      { token }
    );

    remoto = resposta.medicamento;

  } else {
    const resposta = await requisicao(
      '/medicamentos',
      { token }
    );

    remoto = resposta.medicamentos.find(
      item => item.clientId === clientId
    );
  }

  if (!sessaoAtiva()) {
    throw Error('Sessão encerrada.');
  }

  if (!remoto) {
    throw Error(
      'Não foi possível localizar a versão remota.'
    );
  }

  validarRemoto(ctx, remoto);

  if (
    remoto.clientId !== clientId ||
    (local.servidor_id &&
      remoto.id !== local.servidor_id)
  ) {
    throw Error('Identidade remota divergente.');
  }

  return {
    local,
    remoto
  };
}


async function confirmarVersaoAtual(
  ctx,
  token,
  medicamentoRemoto
) {
  const atual = await consultarConflito(
    ctx,
    token,
    {
      client_id: medicamentoRemoto.clientId
    }
  );

  if (
    atual.remoto.id !== medicamentoRemoto.id ||
    atual.remoto.versao !== medicamentoRemoto.versao
  ) {
    throw Error(
      'O medicamento foi alterado novamente. ' +
      'Consulte o conflito antes de continuar.'
    );
  }

  return atual.remoto;
}


export async function resolverConflitoComServidor(
  ctx,
  medicamentoRemoto,
  token
) {
  const sessaoAtiva =
    await verificarResolucao(ctx, token);

  const remoto = await confirmarVersaoAtual(
    ctx,
    token,
    medicamentoRemoto
  );

  if (!sessaoAtiva()) {
    throw Error('Sessão encerrada.');
  }

  await aceitarVersaoServidor(ctx, remoto);

  await atualizarLembretesComSeguranca(
    ctx,
    sessaoAtiva
  );
}


export async function resolverConflitoComLocal(
  ctx,
  medicamentoRemoto,
  token
) {
  const sessaoAtiva =
    await verificarResolucao(ctx, token);

  const remoto = await confirmarVersaoAtual(
    ctx,
    token,
    medicamentoRemoto
  );

  if (!sessaoAtiva()) {
    throw Error('Sessão encerrada.');
  }

  await reaplicarVersaoLocal(ctx, remoto);

  await atualizarAgenda(
    ctx,
    token,
    sessaoAtiva
  );
}

export async function importarAgendaAntiga(ctx) {
  escopo(ctx, true);

  const sessaoAtiva =
    obterValidadorSessao(ctx.usuarioId);

  if (!sessaoAtiva()) {
    throw Error('Sessão indisponível.');
  }

  const resultado =
    await importarMedicamentosLocais(ctx);

  await atualizarLembretesComSeguranca(
    ctx,
    sessaoAtiva
  );

  return resultado;
}