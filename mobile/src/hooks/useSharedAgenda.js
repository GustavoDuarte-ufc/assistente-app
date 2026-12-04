import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';

import {
  carregarAgenda,
} from '../services/sharedAgendaService';

import {
  useSharedMedicationSync,
} from './useSharedMedicationSync';

export function useSharedAgenda(ctx, token) {
  const [medicamentos, setMedicamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const ciclo = useRef(0);

  const usuarioId = ctx?.usuarioId;
  const idosoId = ctx?.idosoId;
  const papel = ctx?.papel;

  const recarregar = useCallback(async () => {
    const consulta = ++ciclo.current;

    if (!usuarioId || !idosoId || !papel) {
      setMedicamentos([]);
      setCarregando(false);
      return;
    }

    try {
      const dados = await carregarAgenda({
        usuarioId,
        idosoId,
        papel,
      });

      if (consulta === ciclo.current) {
        setMedicamentos(dados);
        setErro(null);
      }
    } catch (error) {
      if (consulta === ciclo.current) {
        setErro(
          error.message ||
          'Não foi possível carregar a agenda.'
        );
      }
    } finally {
      if (consulta === ciclo.current) {
        setCarregando(false);
      }
    }
  }, [usuarioId, idosoId, papel]);

  useEffect(() => {
    setMedicamentos([]);
    setCarregando(true);
    setErro(null);

    recarregar();

    return () => {
      ciclo.current++;
    };
  }, [recarregar]);

  const onResult = useCallback(() => {
    recarregar();
  }, [recarregar]);

  const onError = useCallback(error => {
    setErro(
      error.message ||
      'Não foi possível sincronizar a agenda.'
    );
  }, []);

  useSharedMedicationSync(
    ctx,
    token,
    onResult,
    onError
  );

  return {
    medicamentos,
    carregando,
    erro,
    recarregar,
  };
}