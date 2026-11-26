import React from 'react';

import {
  render,
  screen
} from '@testing-library/react-native';

import AppNavigator
  from '../../src/navigation/AppNavigator';

import { useAuth }
  from '../../src/contexts/AuthContext';

jest.mock('../../src/contexts/AuthContext', () => ({
  useAuth: jest.fn()
}));

jest.mock('@react-navigation/native', () => ({

  NavigationContainer: ({ children }) => children

}));

jest.mock('@react-navigation/native-stack', () => {

  const React = require('react');

  const { Text } = require('react-native');

  return {

    createNativeStackNavigator: () => ({

      Navigator: ({ children }) => children,

      Screen: ({ name }) => (
        <Text>{name}</Text>
      )

    })

  };

});

jest.mock('../../src/screens/LoginScreen', () => ({
  __esModule: true,
  default: () => null
}));


jest.mock('../../src/screens/RegisterScreen', () => ({
  __esModule: true,
  default: () => null
}));


jest.mock('../../src/screens/HomeScreen', () => ({
  __esModule: true,
  default: () => null
}));


jest.mock('../../src/screens/MedicamentoScreen', () => ({
  __esModule: true,
  default: () => null
}));

beforeEach(() => {

  jest.resetAllMocks();

});


describe('AppNavigator', () => {

  // TESTE 1 - Rotas públicas

  test('Deve disponibilizar apenas as rotas públicas quando o usuário não estiver autenticado', async () => {

    useAuth.mockReturnValue({
      autenticado: false,
      inicializando: false
    });

    await render(<AppNavigator />);

    expect(
      screen.getByText('Login')
    ).toBeOnTheScreen();

    expect(
      screen.getByText('Cadastro')
    ).toBeOnTheScreen();

    expect(
      screen.queryByText('Home')
    ).toBeNull();

    expect(
      screen.queryByText('Medicamento')
    ).toBeNull();

    expect(
      screen.queryByText('Carregando aplicativo...')
    ).toBeNull();

  });


  // TESTE 2 - Rotas privadas

  test('Deve disponibilizar apenas as rotas privadas quando o usuário estiver autenticado', async () => {

    useAuth.mockReturnValue({
      autenticado: true,
      inicializando: false
    });

    await render(<AppNavigator />);

    expect(
      screen.getByText('Home')
    ).toBeOnTheScreen();

    expect(
      screen.getByText('Medicamento')
    ).toBeOnTheScreen();

    expect(
      screen.queryByText('Login')
    ).toBeNull();

    expect(
      screen.queryByText('Cadastro')
    ).toBeNull();

    expect(
      screen.queryByText('Carregando aplicativo...')
    ).toBeNull();

  });


  // TESTE 3 - Inicialização

  test('Deve apresentar o carregamento sem disponibilizar rotas durante a inicialização', async () => {

    useAuth.mockReturnValue({
      autenticado: false,
      inicializando: true
    });

    await render(<AppNavigator />);

    expect(
      screen.getByText('Carregando aplicativo...')
    ).toBeOnTheScreen();

    expect(
      screen.queryByText('Login')
    ).toBeNull();

    expect(
      screen.queryByText('Cadastro')
    ).toBeNull();

    expect(
      screen.queryByText('Home')
    ).toBeNull();

    expect(
      screen.queryByText('Medicamento')
    ).toBeNull();

  });

});
