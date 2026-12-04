import { useEffect } from 'react';

import { AppState } from 'react-native';

import * as Network from 'expo-network';

import {
  atualizarAgenda,
  atualizarLembretes,
} from '../services/sharedAgendaService';

import {
  obterValidadorSessao,
} from '../services/reminderSessionService';


export function useSharedMedicationSync(
  ctx,
  token,
  onResult,
  onError
) {
  const {
    usuarioId,
    idosoId,
    papel,
  } = ctx || {};

  useEffect(() => {
    if (
      !usuarioId ||
      !idosoId ||
      !papel ||
      !token
    ) {
      return;
    }

    let ativo = true;
    let ocupado = false;

    const contexto = {
      usuarioId,
      idosoId,
      papel,
    };

    const sessaoAtiva =
      obterValidadorSessao(usuarioId);

    const continua = () =>
      ativo && sessaoAtiva();

    async function executar() {
        console.log('[SYNC AUTOMÁTICO]', {
        papel,
        ativo,
        ocupado,
        sessaoAtiva: sessaoAtiva(),
        });
      if (!continua() || ocupado) {
        return;
      }

      ocupado = true;

      try {
        const rede =
          await Network.getNetworkStateAsync();

        if (!continua()) return;

        if (
          rede.isConnected &&
          rede.isInternetReachable !== false
        ) {
          const resultado =
            await atualizarAgenda(
              contexto,
              token,
              continua
            );

          if (continua()) {
            onResult?.(resultado);
          }
        } else {
          await atualizarLembretes(
            contexto,
            continua
          );
        }

      } catch (error) {
        if (continua()) {
          onError?.(error);
        }

      } finally {
        ocupado = false;
      }
    }

    const redeSubscription =
      Network.addNetworkStateListener(
        executar
      );

    const appSubscription =
      AppState.addEventListener(
        'change',
        estado => {
          if (estado === 'active') {
            executar();
          }
        }
      );

    const timer = setInterval(
      executar,
      30000
    );

    executar();

    return () => {
      ativo = false;

      redeSubscription.remove();
      appSubscription.remove();

      clearInterval(timer);
    };

  }, [
    usuarioId,
    idosoId,
    papel,
    token,
    onResult,
    onError,
  ]);
}