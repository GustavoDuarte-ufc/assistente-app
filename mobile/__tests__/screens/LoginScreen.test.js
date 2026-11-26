
import React from 'react';

import { Alert } from 'react-native';

import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
  userEvent
} from '@testing-library/react-native';

import LoginScreen from '../../src/screens/LoginScreen';

import { useAuth } from '../../src/contexts/AuthContext';


// Mock do contexto de autenticação
jest.mock('../../src/contexts/AuthContext', () => ({
  useAuth: jest.fn()
}));


// Funções simuladas
const fazerLogin = jest.fn();

const navigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  replace: jest.fn()
};


// Configuração antes de cada teste
beforeEach(() => {

  jest.resetAllMocks();

  fazerLogin.mockResolvedValue(undefined);

  useAuth.mockReturnValue({
    fazerLogin
  });

  jest.spyOn(Alert, 'alert')
    .mockImplementation(() => {});

});


// Restauração dos métodos originais
afterEach(() => {

  jest.restoreAllMocks();

});


// Função auxiliar para renderizar a tela
async function renderizarLogin() {

  return await render(
    <LoginScreen navigation={navigation} />
  );

}


// Função auxiliar para preencher o formulário
async function preencherFormulario() {

  await fireEvent.changeText(
    screen.getByTestId('login-email'),
    'teste@email.com'
  );

  await fireEvent.changeText(
    screen.getByTestId('login-senha'),
    'SenhaTeste123'
  );

}


// Função auxiliar para controlar uma Promise
function criarPromiseControlavel() {

  let resolver;
  let rejeitar;

  const promise = new Promise((resolve, reject) => {

    resolver = resolve;
    rejeitar = reject;

  });

  return {
    promise,
    resolver,
    rejeitar
  };

}


// Testes da LoginScreen
describe('LoginScreen', () => {

  // TESTE 1
  test('Deve renderizar os campos de login', async () => {

    await renderizarLogin();

    expect(
      screen.getByTestId('login-email')
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId('login-senha')
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId('login-entrar')
    ).toBeOnTheScreen();

  });


  // TESTE 2
  test('Deve atualizar os valores do formulário', async () => {

    await renderizarLogin();

    await preencherFormulario();

    expect(
      screen.getByTestId('login-email')
    ).toHaveProp('value', 'teste@email.com');

    expect(
      screen.getByTestId('login-senha')
    ).toHaveProp('value', 'SenhaTeste123');

  });


  // TESTE 3
  test('Deve realizar login com os dados preenchidos', async () => {

    await renderizarLogin();

    await preencherFormulario();

    await fireEvent.press(
      screen.getByTestId('login-entrar')
    );

    await waitFor(() => {

      expect(fazerLogin).toHaveBeenCalledWith(
        'teste@email.com',
        'SenhaTeste123'
      );

      expect(fazerLogin).toHaveBeenCalledTimes(1);

      expect(
        screen.getByTestId('login-entrar')
      ).toBeEnabled();

    });

  });


  // TESTE 4
  test('Deve apresentar um alerta quando o login falhar', async () => {

    fazerLogin.mockRejectedValue(
      new Error('Credenciais inválidas.')
    );

    await renderizarLogin();

    await preencherFormulario();

    await fireEvent.press(
      screen.getByTestId('login-entrar')
    );

    await waitFor(() => {

      expect(Alert.alert).toHaveBeenCalled();

      expect(
        screen.getByTestId('login-entrar')
      ).toBeEnabled();

    });

    expect(
      Alert.alert.mock.calls[0][1]
    ).toContain('Credenciais inválidas.');

  });


  // TESTE 5
  test('Deve informar quando não existe conexão para login', async () => {

    fazerLogin.mockRejectedValue(
      new Error(
        'Você precisa de internet para realizar o login.'
      )
    );

    await renderizarLogin();

    await preencherFormulario();

    await fireEvent.press(
      screen.getByTestId('login-entrar')
    );

    await waitFor(() => {

      expect(Alert.alert).toHaveBeenCalled();

      expect(
        screen.getByTestId('login-entrar')
      ).toBeEnabled();

    });

    expect(
      Alert.alert.mock.calls[0][1]
    ).toContain('Você precisa de internet');

  });


  // TESTE 6
  test('Deve desabilitar o botão enquanto realiza login', async () => {

    const operacao = criarPromiseControlavel();

    const usuario = userEvent.setup();

    fazerLogin.mockReturnValue(operacao.promise);

    await renderizarLogin();

    await preencherFormulario();

    try {

      await usuario.press(
        screen.getByTestId('login-entrar')
      );

      await waitFor(() => {

        expect(fazerLogin).toHaveBeenCalledTimes(1);

        expect(
          screen.getByTestId('login-entrar')
        ).toBeDisabled();

      });

      // Tenta pressionar o botão novamente
      await usuario.press(
        screen.getByTestId('login-entrar')
      );

      // Não deve iniciar outro login
      expect(fazerLogin).toHaveBeenCalledTimes(1);

    } finally {

      // Finaliza a operação simulada
      await act(async () => {

        operacao.resolver();

        await operacao.promise;

      });

    }

    // Verifica se o botão voltou ao estado inicial
    await waitFor(() => {

      expect(
        screen.getByTestId('login-entrar')
      ).toBeEnabled();

    });

  });

});
