import React, {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react';

import {
  cancelarLembretesUsuario
} from '../services/notificationService';

import {
  iniciarSessaoLembretes,
  encerrarSessaoLembretes,
} from '../services/reminderSessionService';

import {
  login as loginAPI
} from '../services/authService';

import {
  salvarSessao,
  recuperarSessao,
  removerSessao
} from '../services/storageService';

import {
  verificarConexao
} from '../services/networkService';


const AuthContext = createContext(null);


function sessaoValida(dados) {

  return Boolean(
    dados?.usuario?.id &&
    dados?.token
  );

}

export function AuthProvider({ children }) {

  const [sessao, setSessao] = useState(null);

  const [inicializando, setInicializando] = useState(true);


  // RECUPERAR SESSÃO AO ABRIR O APP

  useEffect(() => {

    async function carregarSessao() {

      try {

        const dados = await recuperarSessao();

        if (sessaoValida(dados)) {
          iniciarSessaoLembretes(dados.usuario.id);
          setSessao(dados);

        } else if (dados) {

          await removerSessao();

        }

      } catch (erro) {

        console.error('Falha ao recuperar sessão');

        setSessao(null);

      } finally {

        setInicializando(false);

      }

    }

    carregarSessao();

  }, []);


  // REALIZAR LOGIN

  async function fazerLogin(email, senha) {

    const conectado = await verificarConexao();

    if (!conectado) {

      throw new Error(
        'Você precisa de internet para realizar o login.'
      );

    }

    const resultado = await loginAPI(email, senha);

    const novaSessao = {
      token: resultado.token,
      usuario: resultado.usuario,
      criadaEm: Date.now()
    };

    await salvarSessao(novaSessao);

    iniciarSessaoLembretes(
      novaSessao.usuario.id
    );
    setSessao(novaSessao);

  }


  // REALIZAR LOGOUT

  async function fazerLogout() {
    encerrarSessaoLembretes();

    if (sessao?.usuario?.id) {
      await cancelarLembretesUsuario(
        sessao.usuario.id
      );
    }

    await removerSessao();

    setSessao(null);
  }

  return (

    <AuthContext.Provider
      value={{
        sessao,
        usuario: sessao?.usuario ?? null,
        autenticado: Boolean(sessao),
        inicializando,
        fazerLogin,
        fazerLogout
      }}
    >

      {children}

    </AuthContext.Provider>

  );

}

export function useAuth() {

  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error(
      'useAuth deve ser utilizado dentro do AuthProvider.'
    );
  }

  return contexto;
}
