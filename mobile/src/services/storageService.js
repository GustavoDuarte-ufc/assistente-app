import * as SecureStore from 'expo-secure-store';

const CHAVE_SESSAO = 'agenda_app_sessao';

export async function salvarSessao(sessao) {

  const dados = JSON.stringify(sessao);

  await SecureStore.setItemAsync(
    CHAVE_SESSAO,
    dados
  );

}


export async function recuperarSessao() {

  const dados = await SecureStore.getItemAsync(
    CHAVE_SESSAO
  );

  if (!dados) {
    return null;
  }

  return JSON.parse(dados);

}


export async function removerSessao() {

  await SecureStore.deleteItemAsync(
    CHAVE_SESSAO
  );

}
