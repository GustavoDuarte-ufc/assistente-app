import { useAuth } from '../contexts/AuthContext';

import { useCare } from '../contexts/CareContext';

import { useEffect } from 'react';

import {
  solicitarPermissaoLembretes,
} from '../services/sharedReminderService';

import {
  useSharedMedicationSync,
} from '../hooks/useSharedMedicationSync';

function tratarErro(error) {
  console.warn(
    'Sincronização automática:',
    error.message
  );
}


export default function SharedAgendaRuntime() {
  const {
    usuario,
    sessao,
  } = useAuth();

  const {
    idosoId,
    papel,
    possuiVinculo,
  } = useCare();

  useEffect(() => {
    if (!usuario?.id || !possuiVinculo) {
        return;
    }

    if (papel !== 'cuidador') {
        return;
    }

    }, [usuario?.id, possuiVinculo, papel]);

  useSharedMedicationSync(
    {
      usuarioId: possuiVinculo
        ? usuario?.id
        : null,

      idosoId,
      papel,
    },

    sessao?.token,

    undefined,

    tratarErro
  );

  return null;
}