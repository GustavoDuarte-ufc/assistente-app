let sessaoAtual = null;

export function iniciarSessaoLembretes(usuarioId) {
  sessaoAtual = {
    usuarioId,
    ativa: true,
  };
}

export function encerrarSessaoLembretes() {
  if (sessaoAtual) {
    sessaoAtual.ativa = false;
  }

  sessaoAtual = null;
}

export function obterValidadorSessao(usuarioId) {
  const sessao = sessaoAtual;

  return () =>
    Boolean(
      sessao &&
      sessao.ativa &&
      sessao === sessaoAtual &&
      sessao.usuarioId === usuarioId
    );
}