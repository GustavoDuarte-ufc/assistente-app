import React from 'react';

import {
  renderHook,
  waitFor,
  act
} from '@testing-library/react-native';

import {
  AuthProvider,
  useAuth
} from '../../src/contexts/AuthContext';

import * as authService
  from '../../src/services/authService';

import * as storageService
  from '../../src/services/storageService';

import * as networkService
  from '../../src/services/networkService';

import * as notificationService
  from '../../src/services/notificationService';


// Mock da API de autenticação
jest.mock('../../src/services/authService', () => ({
  login: jest.fn()
}));


// Mock do armazenamento seguro
jest.mock('../../src/services/storageService', () => ({
  salvarSessao: jest.fn(),
  recuperarSessao: jest.fn(),
  removerSessao: jest.fn()
}));


// Mock da conexão com a internet
jest.mock('../../src/services/networkService', () => ({
  verificarConexao: jest.fn()
}));


// Mock do serviço de notificações
jest.mock('../../src/services/notificationService', () => ({
  cancelarLembretesUsuario: jest.fn()
}));

const usuario = {
  id: 'usuario123',
  nome: 'Usuário Teste',
  email: 'teste@email.com'
};


const sessao = {
  token: 'token-ficticio-para-testes',
  usuario,
  criadaEm: 1000
};


const credenciais = {
  email: 'teste@email.com',
  senha: 'SenhaTeste123'
};

beforeEach(() => {

  jest.resetAllMocks();

  // Inicialmente não existe sessão salva
  storageService.recuperarSessao
    .mockResolvedValue(null);

  // Armazenamento bem-sucedido
  storageService.salvarSessao
    .mockResolvedValue(undefined);

  // Remoção bem-sucedida
  storageService.removerSessao
    .mockResolvedValue(undefined);

  // Internet disponível
  networkService.verificarConexao
    .mockResolvedValue(true);

  // Login bem-sucedido
  authService.login.mockResolvedValue({
    token: sessao.token,
    usuario
  });

  // Cancelamento bem-sucedido
  notificationService.cancelarLembretesUsuario
    .mockResolvedValue(undefined);

  // Evita mensagens de erros esperados no terminal
  jest.spyOn(console, 'error')
    .mockImplementation(() => {});

});


afterEach(() => {

  jest.restoreAllMocks();

});

async function renderizarAuth() {

  const resultado = await renderHook(
    () => useAuth(),
    {
      wrapper: AuthProvider
    }
  );

  await waitFor(() => {

    expect(
      resultado.result.current.inicializando
    ).toBe(false);

  });

  return resultado;

}


describe('AuthContext - Inicialização', () => {

  // TESTE 1 - Sem sessão armazenada

  test('Deve inicializar sem autenticação quando não existir sessão salva', async () => {

    const { result } = await renderizarAuth();

    expect(storageService.recuperarSessao)
      .toHaveBeenCalledTimes(1);

    expect(result.current.sessao)
      .toBeNull();

    expect(result.current.usuario)
      .toBeNull();

    expect(result.current.autenticado)
      .toBe(false);

    expect(result.current.inicializando)
      .toBe(false);

    expect(storageService.removerSessao)
      .not.toHaveBeenCalled();

  });


  // TESTE 2 - Recuperação de sessão

  test('Deve recuperar uma sessão válida armazenada', async () => {

    storageService.recuperarSessao
      .mockResolvedValue(sessao);

    const { result } = await renderizarAuth();

    expect(result.current.sessao)
      .toEqual(sessao);

    expect(result.current.usuario)
      .toEqual(usuario);

    expect(result.current.autenticado)
      .toBe(true);

    expect(result.current.inicializando)
      .toBe(false);

    expect(storageService.removerSessao)
      .not.toHaveBeenCalled();

  });


  // TESTE 3 - Recuperação offline

  test('Deve recuperar a sessão mesmo sem conexão com a internet', async () => {

    networkService.verificarConexao
      .mockResolvedValue(false);

    storageService.recuperarSessao
      .mockResolvedValue(sessao);

    const { result } = await renderizarAuth();

    expect(result.current.autenticado)
      .toBe(true);

    expect(result.current.usuario)
      .toEqual(usuario);

    expect(result.current.sessao)
      .toEqual(sessao);

    expect(networkService.verificarConexao)
      .not.toHaveBeenCalled();

    expect(authService.login)
      .not.toHaveBeenCalled();

  });


  // TESTE 4 - Sessão inválida

  test('Deve remover uma sessão armazenada inválida', async () => {

    storageService.recuperarSessao
      .mockResolvedValue({
        usuario,
        criadaEm: 1000
      });

    const { result } = await renderizarAuth();

    expect(storageService.removerSessao)
      .toHaveBeenCalledTimes(1);

    expect(result.current.sessao)
      .toBeNull();

    expect(result.current.usuario)
      .toBeNull();

    expect(result.current.autenticado)
      .toBe(false);

  });


  // TESTE 5 - Falha no armazenamento

  test('Deve finalizar a inicialização mesmo quando a recuperação falhar', async () => {

    storageService.recuperarSessao
      .mockRejectedValue(
        new Error('Falha no armazenamento seguro.')
      );

    const { result } = await renderizarAuth();

    expect(result.current.sessao)
      .toBeNull();

    expect(result.current.usuario)
      .toBeNull();

    expect(result.current.autenticado)
      .toBe(false);

    expect(result.current.inicializando)
      .toBe(false);

    expect(console.error)
      .toHaveBeenCalledWith(
        'Falha ao recuperar sessão'
      );

  });

});



describe('AuthContext - Login', () => {

  // TESTE 6 - Login bem-sucedido

  test('Deve autenticar o usuário e armazenar a sessão', async () => {

    const { result } = await renderizarAuth();

    await act(async () => {

      await result.current.fazerLogin(
        credenciais.email,
        credenciais.senha
      );

    });

    expect(networkService.verificarConexao)
      .toHaveBeenCalledTimes(1);

    expect(authService.login)
      .toHaveBeenCalledWith(
        credenciais.email,
        credenciais.senha
      );

    expect(authService.login)
      .toHaveBeenCalledTimes(1);

    expect(storageService.salvarSessao)
      .toHaveBeenCalledWith({
        token: sessao.token,
        usuario,
        criadaEm: expect.any(Number)
      });

    expect(storageService.salvarSessao)
      .toHaveBeenCalledTimes(1);

    expect(result.current.autenticado)
      .toBe(true);

    expect(result.current.usuario)
      .toEqual(usuario);

    expect(result.current.sessao)
      .toEqual({
        token: sessao.token,
        usuario,
        criadaEm: expect.any(Number)
      });

  });


  // TESTE 7 - Login offline

  test('Deve impedir um novo login sem conexão com a internet', async () => {

    networkService.verificarConexao
      .mockResolvedValue(false);

    const { result } = await renderizarAuth();

    await act(async () => {

      await expect(
        result.current.fazerLogin(
          credenciais.email,
          credenciais.senha
        )
      ).rejects.toThrow(
        'Você precisa de internet para realizar o login.'
      );

    });

    expect(networkService.verificarConexao)
      .toHaveBeenCalledTimes(1);

    expect(authService.login)
      .not.toHaveBeenCalled();

    expect(storageService.salvarSessao)
      .not.toHaveBeenCalled();

    expect(result.current.autenticado)
      .toBe(false);

    expect(result.current.sessao)
      .toBeNull();

  });


  // TESTE 8 - Credenciais inválidas

  test('Deve permanecer sem autenticação quando as credenciais forem inválidas', async () => {

    authService.login.mockRejectedValue(
      new Error('Credenciais inválidas.')
    );

    const { result } = await renderizarAuth();

    await act(async () => {

      await expect(
        result.current.fazerLogin(
          credenciais.email,
          credenciais.senha
        )
      ).rejects.toThrow(
        'Credenciais inválidas.'
      );

    });

    expect(authService.login)
      .toHaveBeenCalledTimes(1);

    expect(storageService.salvarSessao)
      .not.toHaveBeenCalled();

    expect(result.current.autenticado)
      .toBe(false);

    expect(result.current.usuario)
      .toBeNull();

    expect(result.current.sessao)
      .toBeNull();

  });


  // TESTE 9 - Falha ao salvar a sessão

  test('Deve permanecer sem autenticação quando não conseguir salvar a sessão', async () => {

    storageService.salvarSessao
      .mockRejectedValue(
        new Error('Falha ao salvar sessão.')
      );

    const { result } = await renderizarAuth();

    await act(async () => {

      await expect(
        result.current.fazerLogin(
          credenciais.email,
          credenciais.senha
        )
      ).rejects.toThrow(
        'Falha ao salvar sessão.'
      );

    });

    expect(authService.login)
      .toHaveBeenCalledTimes(1);

    expect(storageService.salvarSessao)
      .toHaveBeenCalledTimes(1);

    expect(result.current.autenticado)
      .toBe(false);

    expect(result.current.usuario)
      .toBeNull();

    expect(result.current.sessao)
      .toBeNull();

  });

});


describe('AuthContext - Logout', () => {

  // TESTE 10 - Logout bem-sucedido

  test('Deve cancelar os lembretes e encerrar a sessão', async () => {

    storageService.recuperarSessao
      .mockResolvedValue(sessao);

    const { result } = await renderizarAuth();

    expect(result.current.autenticado)
      .toBe(true);

    await act(async () => {

      await result.current.fazerLogout();

    });

    expect(
      notificationService.cancelarLembretesUsuario
    ).toHaveBeenCalledWith(usuario.id);

    expect(
      notificationService.cancelarLembretesUsuario
    ).toHaveBeenCalledTimes(1);

    expect(storageService.removerSessao)
      .toHaveBeenCalledTimes(1);

    expect(result.current.autenticado)
      .toBe(false);

    expect(result.current.usuario)
      .toBeNull();

    expect(result.current.sessao)
      .toBeNull();

  });


  // TESTE 11 - Ordem das operações

  test('Deve cancelar os lembretes antes de remover a sessão', async () => {

    storageService.recuperarSessao
      .mockResolvedValue(sessao);

    const { result } = await renderizarAuth();

    await act(async () => {

      await result.current.fazerLogout();

    });

    expect(
      notificationService.cancelarLembretesUsuario
    ).toHaveBeenCalledTimes(1);

    expect(storageService.removerSessao)
      .toHaveBeenCalledTimes(1);

    const ordemCancelamento =
      notificationService.cancelarLembretesUsuario
        .mock.invocationCallOrder[0];

    const ordemRemocao =
      storageService.removerSessao
        .mock.invocationCallOrder[0];

    expect(ordemCancelamento)
      .toBeLessThan(ordemRemocao);

    expect(result.current.autenticado)
      .toBe(false);

  });


  // TESTE 12 - Falha no cancelamento

  test('Deve manter a sessão quando o cancelamento dos lembretes falhar', async () => {

    storageService.recuperarSessao
      .mockResolvedValue(sessao);

    notificationService.cancelarLembretesUsuario
      .mockRejectedValue(
        new Error('Falha ao cancelar lembretes.')
      );

    const { result } = await renderizarAuth();

    await act(async () => {

      await expect(
        result.current.fazerLogout()
      ).rejects.toThrow(
        'Falha ao cancelar lembretes.'
      );

    });

    expect(
      notificationService.cancelarLembretesUsuario
    ).toHaveBeenCalledWith(usuario.id);

    expect(storageService.removerSessao)
      .not.toHaveBeenCalled();

    expect(result.current.autenticado)
      .toBe(true);

    expect(result.current.usuario)
      .toEqual(usuario);

    expect(result.current.sessao)
      .toEqual(sessao);

  });

});
