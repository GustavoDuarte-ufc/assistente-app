import * as Network from 'expo-network';

import { requisicao } from './apiService';

import {
  escopo,
} from '../validators/sharedMedicationValidator';

import * as repo from '../repositories/sharedSyncRepository';

const ativos = new Map();

export function sincronizarAgenda(
  ctx,
  token,
  continua = () => true
) {
  const chave = escopo(ctx).join(':');

  if (!token) {
    return Promise.reject(
      Error('Sessão inválida.')
    );
  }

  if (ativos.has(chave)) {
    return ativos.get(chave);
  }

  const tarefa = executar(
    ctx,
    token,
    continua
  ).finally(() => ativos.delete(chave));

  ativos.set(chave, tarefa);

  return tarefa;
}

async function conectado() {
  const rede = await Network.getNetworkStateAsync();

  return (
    rede.isConnected === true &&
    rede.isInternetReachable !== false
  );
}

async function executar(ctx, token, continua) {
  const resultado = {
    enviados: 0,
    conflitos: 0,
    recebidos: false,
  };

  if (ctx.papel === 'administrador') {
    while (continua()) {

      // Verifica a conexão antes de reservar
      // uma operação pendente.
      if (!(await conectado()) || !continua()) {
        return resultado;
      }

      const op = await repo.reservar(ctx);

      if (!op || !continua()) {
        break;
      }

      const criar = op.tipo === 'criar';

      if (
        !criar &&
        !/^[a-f0-9]{24}$/.test(op.servidor_id || '')
      ) {
        await repo.bloquear(ctx, op);

        resultado.conflitos++;

        continue;
      }

      try {
        const r = await requisicao(
          criar
            ? '/medicamentos'
            : `/medicamentos/${op.servidor_id}`,
          {
            token,

            method: criar
              ? 'POST'
              : op.tipo === 'editar'
                ? 'PATCH'
                : 'DELETE',

            body: op.payload,
          }
        );

        await repo.confirmar(
          ctx,
          op,
          r.medicamento
        );

        resultado.enviados++;

      } catch (e) {

        if ([400, 404, 409].includes(e.status)) {
          await repo.bloquear(ctx, op);

          resultado.conflitos++;

        } else {
          throw e;
        }
      }
    }
  }

  // Consulta a agenda remota somente quando
  // existe conexão e a sessão continua ativa.
  if (
    continua() &&
    await conectado() &&
    continua()
  ) {
    const r = await requisicao(
      '/medicamentos',
      { token }
    );

    if (continua()) {
      await repo.aplicarAgenda(ctx, r);

      resultado.recebidos = true;
    }
  }

  return resultado;
}