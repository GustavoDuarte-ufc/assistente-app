
import React from 'react';

import { Alert } from 'react-native';

import {
  render,
  screen,
  fireEvent,
  waitFor,
  act
} from '@testing-library/react-native';

import RegisterScreen from '../../src/screens/RegisterScreen';

import * as authService from '../../src/services/authService';


// Mock do serviço de autenticação
jest.mock('../../src/services/authService', () => ({
  cadastrar: jest.fn()
}));


// Mock da navegação
const navigation = {
  navigate: jest.fn(),
  goBack: jest.fn()
};


beforeEach(() => {

  jest.resetAllMocks();

  authService.cadastrar.mockResolvedValue({
    mensagem: 'Usuário cadastrado com sucesso.'
  });

  jest.spyOn(Alert, 'alert')
    .mockImplementation(() => {});

});


afterEach(() => {

  jest.restoreAllMocks();

});


// Renderização da tela
async function renderizarCadastro() {

  return await render(
    <RegisterScreen navigation={navigation} />
  );

}


// Preenchimento do formulário
async function preencherCadastro() {

  await fireEvent.changeText(
    screen.getByTestId('cadastro-nome'),
    'Usuário Teste'
  );

  await fireEvent.changeText(
    screen.getByTestId('cadastro-email'),
    'teste@email.com'
  );

  await fireEvent.changeText(
    screen.getByTestId('cadastro-senha'),
    'SenhaTeste123'
  );

}


describe('RegisterScreen', () => {

  // TESTE 1 - Renderização
  test('Deve renderizar os campos de cadastro', async () => {

    await renderizarCadastro();

    expect(
      screen.getByTestId('cadastro-nome')
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId('cadastro-email')
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId('cadastro-senha')
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId('cadastro-confirmar')
    ).toBeOnTheScreen();

  });


  // TESTE 2 - Cadastro com sucesso
  test('Deve cadastrar um usuário com sucesso', async () => {

    await renderizarCadastro();

    await preencherCadastro();

    await fireEvent.press(
      screen.getByTestId('cadastro-confirmar')
    );

    await waitFor(() => {

      expect(authService.cadastrar)
        .toHaveBeenCalledWith(
          'Usuário Teste',
          'teste@email.com',
          'SenhaTeste123'
        );

      expect(authService.cadastrar)
        .toHaveBeenCalledTimes(1);

      expect(Alert.alert)
        .toHaveBeenCalledWith(
          'Sucesso',
          'Usuário cadastrado com sucesso.',
          [
            {
              text: 'Voltar ao login',
              onPress: expect.any(Function)
            }
          ]
        );

    });

    // Ainda não deve ter retornado ao login
    expect(navigation.goBack)
      .not.toHaveBeenCalled();

    // Recupera os botões do alerta
    const botoes = Alert.alert.mock.calls[0][2];

    const botaoVoltar = botoes.find(
      botao => botao.text === 'Voltar ao login'
    );

    expect(botaoVoltar).toBeDefined();

    // Simula a confirmação do alerta
    await act(async () => {

      botaoVoltar.onPress();

    });

    expect(navigation.goBack)
      .toHaveBeenCalledTimes(1);

    expect(
      screen.getByTestId('cadastro-confirmar')
    ).toBeEnabled();

  });


  // TESTE 3 - Falha no cadastro
  test('Deve apresentar um alerta quando o cadastro falhar', async () => {

    authService.cadastrar.mockRejectedValue(
      new Error('E-mail já cadastrado.')
    );

    await renderizarCadastro();

    await preencherCadastro();

    await fireEvent.press(
      screen.getByTestId('cadastro-confirmar')
    );

    await waitFor(() => {

      expect(Alert.alert)
        .toHaveBeenCalledWith(
          'Erro no cadastro',
          'E-mail já cadastrado.'
        );

    });

    expect(navigation.goBack)
      .not.toHaveBeenCalled();

    expect(
      screen.getByTestId('cadastro-confirmar')
    ).toBeEnabled();

  });


  // TESTE 4 - Campos obrigatórios
  test('Deve impedir o cadastro com campos vazios', async () => {

    await renderizarCadastro();

    await fireEvent.press(
      screen.getByTestId('cadastro-confirmar')
    );

    expect(Alert.alert)
      .toHaveBeenCalledWith(
        'Atenção',
        'Preencha todos os campos.'
      );

    expect(authService.cadastrar)
      .not.toHaveBeenCalled();

    expect(navigation.goBack)
      .not.toHaveBeenCalled();

  });


  // TESTE 5 - Senha curta
  test('Deve impedir o cadastro com senha menor que 8 caracteres', async () => {

    await renderizarCadastro();

    await preencherCadastro();

    await fireEvent.changeText(
      screen.getByTestId('cadastro-senha'),
      '1234567'
    );

    await fireEvent.press(
      screen.getByTestId('cadastro-confirmar')
    );

    expect(Alert.alert)
      .toHaveBeenCalledWith(
        'Atenção',
        'A senha precisa ter pelo menos 8 caracteres.'
      );

    expect(authService.cadastrar)
      .not.toHaveBeenCalled();

    expect(navigation.goBack)
      .not.toHaveBeenCalled();

  });


  // TESTE 6 - Proteção visual da senha
  test('Deve ocultar os caracteres da senha', async () => {

    await renderizarCadastro();

    expect(
      screen.getByTestId('cadastro-senha')
    ).toHaveProp('secureTextEntry', true);

  });

});
