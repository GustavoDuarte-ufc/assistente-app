import { requisicao } from './apiService';

const BASE = '/historico';

function montarQuery(filtros = {}) {
  const parametros = Object.entries(filtros)
    .filter(([, valor]) =>
      valor !== undefined &&
      valor !== null &&
      valor !== ''
    )
    .map(([chave, valor]) =>
      `${encodeURIComponent(chave)}=${encodeURIComponent(valor)}`
    );

  return parametros.length
    ? `?${parametros.join('&')}`
    : '';
}

export async function listarEventos(
  token,
  filtros = {}
) {
  return requisicao(
    `${BASE}${montarQuery(filtros)}`,
    { token }
  );
}

export async function obterResumo(
  token,
  filtros = {}
) {
  return requisicao(
    `${BASE}/resumo${montarQuery(filtros)}`,
    { token }
  );
}

export async function buscarEvento(
  token,
  eventoId
) {
  const resposta = await requisicao(
    `${BASE}/${encodeURIComponent(eventoId)}`,
    { token }
  );

  return resposta.evento;
}