import React from 'react';

import {
  render,
  fireEvent,
  screen,
} from '@testing-library/react-native';

import HomeScreen from '../../src/screens/HomeScreen';

import { useAuth } from '../../src/contexts/AuthContext';
import { useCare } from '../../src/contexts/CareContext';

jest.mock('../../src/contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('../../src/contexts/CareContext', () => ({
  useCare: jest.fn(),
}));

jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: () => null,
}));

jest.mock('../../src/components/CareProfileCard', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../../src/components/DashboardModules', () => {
  const React = require('react');

  const {
    View,
    Text,
    TouchableOpacity,
  } = require('react-native');

  return {
    __esModule: true,

    default: ({ onMedicamentos, ocupado }) => (
      <View>
        <TouchableOpacity
          accessibilityRole="button"
          disabled={ocupado}
          onPress={onMedicamentos}
        >
          <Text>Medicamentos</Text>
        </TouchableOpacity>
      </View>
    ),
  };
});

const usuario = {
  id: 'a'.repeat(24),
  nome: 'Usuário Teste',
};

const navigation = {
  navigate: jest.fn(),
};

const avisoOffline =
  'Dados salvos no dispositivo. Podem estar desatualizados.';

function configurarCare(
  administrador = true,
  modoOffline = false
) {
  useCare.mockReturnValue({
    administrador,
    modoOffline,
    papel: administrador
      ? 'administrador'
      : 'cuidador',
  });
}

async function abrirHome() {
  return render(
    <HomeScreen navigation={navigation} />
  );
}

beforeEach(() => {
  jest.clearAllMocks();

  useAuth.mockReturnValue({
    usuario,
  });

  configurarCare();
});

describe('HomeScreen', () => {
  test('T01 - Apresenta o nome do usuário autenticado', async () => {
    await abrirHome();

    expect(
      screen.getByText('Olá, Usuário!')
    ).toBeTruthy();
  });

  test('T02 - Apresenta a mensagem de boas-vindas', async () => {
    await abrirHome();

    expect(
      screen.getByText('Vamos cuidar juntos.')
    ).toBeTruthy();
  });

  test('T03 - Apresenta aviso no ambiente offline', async () => {
    configurarCare(true, true);

    await abrirHome();

    expect(
      screen.getByText(avisoOffline)
    ).toBeTruthy();
  });

  test('T04 - Não apresenta aviso no ambiente online', async () => {
    await abrirHome();

    expect(
      screen.queryByText(avisoOffline)
    ).toBeNull();
  });

  test('T05 - Apresenta acesso à agenda compartilhada', async () => {
    await abrirHome();

    expect(
      screen.getByText('Medicamentos')
    ).toBeTruthy();
  });

  test('T06 - Administrador acessa agenda compartilhada', async () => {
    await abrirHome();

    await fireEvent.press(
      screen.getByText('Medicamentos')
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith('SharedAgenda');
  });

  test('T07 - Cuidador acessa agenda compartilhada', async () => {
    configurarCare(false);

    await abrirHome();

    await fireEvent.press(
      screen.getByText('Medicamentos')
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith('SharedAgenda');
  });

  test('T08 - Administrador acessa agenda offline', async () => {
    configurarCare(true, true);

    await abrirHome();

    await fireEvent.press(
      screen.getByText('Medicamentos')
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith('SharedAgenda');
  });

  test('T09 - Cuidador acessa agenda offline', async () => {
    configurarCare(false, true);

    await abrirHome();

    await fireEvent.press(
      screen.getByText('Medicamentos')
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith('SharedAgenda');
  });

  test('T10 - Apresenta botão de configurações', async () => {
    await abrirHome();

    expect(
      screen.getByLabelText('Configurações')
    ).toBeTruthy();
  });

  test('T11 - Administrador acessa configurações', async () => {
    await abrirHome();

    await fireEvent.press(
      screen.getByTestId('home-configuracoes')
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith('Settings');
  });

  test('T12 - Cuidador acessa configurações', async () => {
    configurarCare(false);

    await abrirHome();

    await fireEvent.press(
      screen.getByTestId('home-configuracoes')
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith('Settings');
  });

  test('T13 - Permite acessar configurações offline', async () => {
    configurarCare(true, true);

    await abrirHome();

    await fireEvent.press(
      screen.getByTestId('home-configuracoes')
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith('Settings');
  });

  test('T14 - Apresenta mensagem do rodapé', async () => {
    await abrirHome();

    expect(
      screen.getByText('Cuidar é estar presente.')
    ).toBeTruthy();
  });
});