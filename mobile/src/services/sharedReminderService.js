import {
  possuiPermissao,
  solicitarPermissao,
  gerarIdentificador,
  agendarLembrete,
  cancelarLembrete,
  listarLembretes,
} from './notificationService';

import {
  listarCompartilhados,
} from '../repositories/sharedMedicationRepository';

import {
  listarPreferencias,
} from '../repositories/reminderPreferenceRepository';

const tarefas = new Map();

export function identificadorMedicamento(
  ctx,
  clientId
) {
  return `shared-${ctx.idosoId}-${clientId}`;
}

export async function solicitarPermissaoLembretes() {
  if (await possuiPermissao()) {
    return true;
  }

  return solicitarPermissao();
}

export function reconciliarLembretes(
  ctx,
  sessaoAtiva = () => true
) {
  const chave = ctx.usuarioId;

  const anterior =
    tarefas.get(chave) || Promise.resolve();

  const tarefa = anterior
    .catch(() => {})
    .then(() =>
      executarReconciliacao(ctx, sessaoAtiva)
    );

  tarefas.set(chave, tarefa);

  const limpar = () => {
    if (tarefas.get(chave) === tarefa) {
      tarefas.delete(chave);
    }
  };

  tarefa.then(limpar, limpar);

  return tarefa;
}

async function executarReconciliacao(
  ctx,
  sessaoAtiva
) {
  const resultado = {
    agendados: 0,
    cancelados: 0,
    mantidos: 0,
    semPermissao: false,
  };

  if (!sessaoAtiva()) return resultado;

  const medicamentos =
    await listarCompartilhados(ctx);

  const preferencias =
    await listarPreferencias(ctx);

  const mapaPreferencias = new Map(
    preferencias.map(item => [
      item.client_id,
      Number(item.ativo) === 1,
    ])
  );

  const desejados = new Map();

  for (const medicamento of medicamentos) {
    if (medicamento.excluido_em) continue;

    const lembreteAtivo =
      mapaPreferencias.get(
        medicamento.client_id
      ) ?? true;

    if (!lembreteAtivo) {
      continue;
    }

    const id = identificadorMedicamento(
      ctx,
      medicamento.client_id
    );

    const identificador = gerarIdentificador(
      ctx.usuarioId,
      id
    );

    desejados.set(identificador, {
      id,
      usuario_id: ctx.usuarioId,
      horario: medicamento.horario,
    });
  }

  const notificacoes = await listarLembretes();

  const permissao = await possuiPermissao();

  resultado.semPermissao = !permissao;

  const mantidos = new Set();

  for (const notificacao of notificacoes) {
    if (!sessaoAtiva()) return resultado;

    const dados = notificacao.content.data;

    if (dados?.usuarioId !== ctx.usuarioId) {
      continue;
    }

    const desejado = desejados.get(
      notificacao.identifier
    );

    const deveCancelar =
      !permissao ||
      !desejado ||
      desejado.horario !== dados.horario;

    if (deveCancelar) {
      await cancelarLembrete(
        notificacao.identifier
      );

      resultado.cancelados++;
    } else {
      mantidos.add(notificacao.identifier);

      resultado.mantidos++;
    }
  }

  if (!permissao) return resultado;

  for (const [identificador, medicamento]
    of desejados) {

    if (!sessaoAtiva()) return resultado;

    if (mantidos.has(identificador)) {
      continue;
    }

    const notificacaoId =
      await agendarLembrete(medicamento);

    if (!sessaoAtiva()) {
      await cancelarLembrete(notificacaoId);
      return resultado;
    }

    resultado.agendados++;
  }

  return resultado;
}