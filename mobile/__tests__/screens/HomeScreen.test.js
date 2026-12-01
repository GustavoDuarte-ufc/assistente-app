import React from 'react';

import {
  Alert,
  AppState
} from 'react-native';

import { useCare } from '../../src/contexts/CareContext';

import {
  render,
  screen,
  fireEvent,
  waitFor,
  act
} from '@testing-library/react-native';

import HomeScreen from '../../src/screens/HomeScreen';

import { useAuth } from '../../src/contexts/AuthContext';

import * as Network from 'expo-network';

import * as medicamentoService
  from '../../src/services/medicamentoService';

import * as notificationService
  from '../../src/services/notificationService';


// Mock da autenticação
jest.mock('../../src/contexts/AuthContext', () => ({
  useAuth: jest.fn()
}));


// Mock da conexão com a internet
jest.mock('expo-network', () => ({
  useNetworkState: jest.fn()
}));

jest.mock('../../src/contexts/CareContext', () => ({
    useCare: jest.fn()
}));

jest.mock('@expo/vector-icons', () => ({
    MaterialCommunityIcons: () => null
}));


// Mock da navegação
jest.mock('@react-navigation/native', () => {

  const React = require('react');

  return {

    useFocusEffect: (callback) => {

      React.useEffect(callback, [callback]);

    }

  };

});


// Mock do serviço de medicamentos
jest.mock('../../src/services/medicamentoService', () => ({
  listar: jest.fn(),
  excluir: jest.fn(),
  sincronizarLembretes: jest.fn()
}));


// Mock do serviço de notificações
jest.mock('../../src/services/notificationService', () => ({
  solicitarPermissao: jest.fn(),
  listarLembretes: jest.fn()
}));

const usuario = {
  id: 'usuario123',
  nome: 'Usuário Teste',
  email: 'teste@email.com'
};


const medicamento = {
  id: 1,
  usuario_id: usuario.id,
  nome: 'Medicamento Teste',
  dosagem: 'Dosagem teste',
  horario: '08:00',
  observacoes: '',
  notificacao_id: 'medicamento-usuario123-1'
};


// Mock do logout
const fazerLogout = jest.fn();


// Mock da navegação
const navigation = {
  navigate: jest.fn(),
  goBack: jest.fn()
};

beforeEach(() => {

  jest.resetAllMocks();

  useCare.mockReturnValue({

    idoso: {
        _id: '674000000000000000000001',
        nome: 'Maria da Silva'
    },

    idosoId: '674000000000000000000001',

    papel: 'administrador',

    status: 'vinculado',

    possuiVinculo: true,

    administrador: true,

    cuidador: false,

    carregando: false,

    modoOffline: false,

    origem: 'servidor',

    atualizadoEm: Date.now(),

    erro: null,

    atualizarAmbiente: jest.fn().mockResolvedValue(undefined)

  });

  // Usuário autenticado
  useAuth.mockReturnValue({
    usuario,
    fazerLogout
  });

  // Logout bem-sucedido
  fazerLogout.mockResolvedValue(undefined);

  // Conexão disponível
  Network.useNetworkState.mockReturnValue({
    isConnected: true,
    isInternetReachable: true
  });

  // Lista com um medicamento
  medicamentoService.listar.mockResolvedValue([
    medicamento
  ]);

  // Exclusão bem-sucedida
  medicamentoService.excluir.mockResolvedValue(
    undefined
  );

  // Sincronização bem-sucedida
  medicamentoService.sincronizarLembretes
    .mockResolvedValue({
      permitido: true,
      agendados: 1,
      pendentes: 0
    });

  // Permissão concedida
  notificationService.solicitarPermissao
    .mockResolvedValue(true);

  notificationService.listarLembretes
    .mockResolvedValue([]);

  // Simulação dos alertas
  jest.spyOn(Alert, 'alert')
    .mockImplementation(() => {});

  // Simulação do monitoramento do AppState
  jest.spyOn(AppState, 'addEventListener')
    .mockImplementation(() => ({
      remove: jest.fn()
    }));

});


afterEach(() => {

  jest.restoreAllMocks();

});

async function renderizarHome() {

  const resultado = await render(
    <HomeScreen navigation={navigation} />
  );

  await waitFor(() => {

    expect(medicamentoService.listar)
      .toHaveBeenCalledWith(usuario.id);

    expect(
      screen.getByTestId('home-novo-medicamento')
    ).toBeEnabled();

    expect(
      screen.queryByText(
        'Sincronizando lembretes...'
      )
    ).toBeNull();

  });

  return resultado;

}


describe('HomeScreen', () => {

  // TESTE 1 - Identificação do usuário

  test('Deve apresentar o nome do usuário autenticado', async () => {

    await renderizarHome();

    expect(
      screen.getByText('Olá, Usuário Teste!')
    ).toBeOnTheScreen();

  });


  // TESTE 2 - Listagem dos medicamentos

  test('Deve apresentar os medicamentos cadastrados', async () => {

    await renderizarHome();

    expect(
      screen.getByText('Medicamento Teste')
    ).toBeOnTheScreen();

    expect(
      screen.getByText(/Dosagem teste/)
    ).toBeOnTheScreen();

    expect(
      screen.getByText(/08:00/)
    ).toBeOnTheScreen();

    expect(
      screen.getByText('Seus medicamentos (1)')
    ).toBeOnTheScreen();

    expect(medicamentoService.listar)
      .toHaveBeenCalledWith(usuario.id);

  });


  // TESTE 3 - Sincronização inicial

  test('Deve sincronizar os lembretes ao abrir a tela', async () => {

    await renderizarHome();

    expect(
      medicamentoService.sincronizarLembretes
    ).toHaveBeenCalledWith(usuario.id);

    expect(
      medicamentoService.sincronizarLembretes
    ).toHaveBeenCalledTimes(1);

  });


  // TESTE 4 - Agenda vazia

  test('Deve apresentar uma mensagem quando não existirem medicamentos', async () => {

    medicamentoService.listar.mockResolvedValue([]);

    medicamentoService.sincronizarLembretes
      .mockResolvedValue({
        permitido: true,
        agendados: 0,
        pendentes: 0
      });

    await renderizarHome();

    expect(
      screen.getByText(
        'Você ainda não possui medicamentos cadastrados.'
      )
    ).toBeOnTheScreen();

    expect(
      screen.getByText('Seus medicamentos (0)')
    ).toBeOnTheScreen();

    expect(
      screen.queryByText('Medicamento Teste')
    ).toBeNull();

  });


  // TESTE 5 - Conexão online

  test('Deve apresentar o status online', async () => {

    Network.useNetworkState.mockReturnValue({
      isConnected: true,
      isInternetReachable: true
    });

    await renderizarHome();

    expect(
      screen.getByText('Você está online')
    ).toBeOnTheScreen();

    expect(
      screen.queryByText('Você está offline')
    ).toBeNull();

  });


  // TESTE 6 - Funcionamento offline

  test('Deve apresentar os medicamentos mesmo sem internet', async () => {

    Network.useNetworkState.mockReturnValue({
      isConnected: false,
      isInternetReachable: false
    });

    await renderizarHome();

    expect(
      screen.getByText('Você está offline')
    ).toBeOnTheScreen();

    expect(
      screen.getByText('Medicamento Teste')
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId('home-novo-medicamento')
    ).toBeEnabled();

    expect(medicamentoService.listar)
      .toHaveBeenCalledWith(usuario.id);

    expect(
      medicamentoService.sincronizarLembretes
    ).toHaveBeenCalledWith(usuario.id);

  });


  // TESTE 7 - Navegação para cadastro

  test('Deve navegar para a tela de cadastro de medicamentos', async () => {

    await renderizarHome();

    await fireEvent.press(
      screen.getByTestId('home-novo-medicamento')
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith('Medicamento');

    expect(navigation.navigate)
      .toHaveBeenCalledTimes(1);

  });


  // TESTE 8 - Navegação para edição

  test('Deve navegar para a edição do medicamento selecionado', async () => {

    await renderizarHome();

    await fireEvent.press(
      screen.getByTestId('medicamento-editar-1')
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith(
        'Medicamento',
        {
          medicamentoId: 1
        }
      );

    expect(navigation.navigate)
      .toHaveBeenCalledTimes(1);

  });


  // TESTE 9 - Confirmação de exclusão

  test('Deve solicitar confirmação antes de excluir um medicamento', async () => {

    await renderizarHome();

    await fireEvent.press(
      screen.getByTestId('medicamento-excluir-1')
    );

    expect(Alert.alert)
      .toHaveBeenCalledWith(
        'Excluir medicamento',
        'Deseja realmente excluir este medicamento e cancelar seu lembrete?',
        [
          {
            text: 'Cancelar',
            style: 'cancel'
          },
          {
            text: 'Excluir',
            style: 'destructive',
            onPress: expect.any(Function)
          }
        ]
      );

    expect(medicamentoService.excluir)
      .not.toHaveBeenCalled();

  });


  // TESTE 10 - Exclusão confirmada

  test('Deve excluir o medicamento após a confirmação', async () => {

    await renderizarHome();

    await fireEvent.press(
      screen.getByTestId('medicamento-excluir-1')
    );

    expect(Alert.alert)
      .toHaveBeenCalledTimes(1);

    const botoes = Alert.alert.mock.calls[0][2];

    const botaoExcluir = botoes.find(
      botao => botao.text === 'Excluir'
    );

    expect(botaoExcluir).toBeDefined();

    expect(medicamentoService.excluir)
      .not.toHaveBeenCalled();

    // Simula a lista após a exclusão
    medicamentoService.listar.mockResolvedValue([]);

    medicamentoService.sincronizarLembretes
      .mockResolvedValue({
        permitido: true,
        agendados: 0,
        pendentes: 0
      });

    // Confirma a exclusão
    await act(async () => {

      await botaoExcluir.onPress();

    });

    await waitFor(() => {

      expect(medicamentoService.excluir)
        .toHaveBeenCalledWith(
          usuario.id,
          1
        );

      expect(medicamentoService.excluir)
        .toHaveBeenCalledTimes(1);

      expect(
        medicamentoService.sincronizarLembretes
      ).toHaveBeenCalledTimes(2);

      expect(medicamentoService.listar)
        .toHaveBeenCalledTimes(2);

      expect(
        screen.queryByText('Medicamento Teste')
      ).toBeNull();

      expect(
        screen.getByText('Seus medicamentos (0)')
      ).toBeOnTheScreen();

      expect(
        screen.getByText(
          'Você ainda não possui medicamentos cadastrados.'
        )
      ).toBeOnTheScreen();

    });

  });


  // TESTE 11 - Lembretes pendentes

  test('Deve apresentar um aviso quando existirem lembretes pendentes', async () => {

    medicamentoService.sincronizarLembretes
      .mockResolvedValue({
        permitido: false,
        agendados: 0,
        pendentes: 1
      });

    await renderizarHome();

    expect(
      screen.getByText(
        'Existem lembretes que podem não estar programados.'
      )
    ).toBeOnTheScreen();

    expect(
      screen.getByText('Verificar lembretes')
    ).toBeOnTheScreen();

    expect(
      screen.getByText('Medicamento Teste')
    ).toBeOnTheScreen();

  });


  // TESTE 12 - Confirmação de logout

  test('Deve solicitar confirmação antes de encerrar a sessão', async () => {

    await renderizarHome();

    await fireEvent.press(
      screen.getByTestId('home-sair')
    );

    expect(Alert.alert)
      .toHaveBeenCalledWith(
        'Encerrar sessão',
        'Seus lembretes serão interrompidos até você entrar novamente.',
        [
          {
            text: 'Cancelar',
            style: 'cancel'
          },
          {
            text: 'Sair',
            style: 'destructive',
            onPress: expect.any(Function)
          }
        ]
      );

    expect(fazerLogout)
      .not.toHaveBeenCalled();

  });


  // TESTE 13 - Logout confirmado

  test('Deve encerrar a sessão após a confirmação', async () => {

    await renderizarHome();

    await fireEvent.press(
      screen.getByTestId('home-sair')
    );

    expect(Alert.alert)
      .toHaveBeenCalledTimes(1);

    const botoes = Alert.alert.mock.calls[0][2];

    const botaoSair = botoes.find(
      botao => botao.text === 'Sair'
    );

    expect(botaoSair).toBeDefined();

    expect(fazerLogout)
      .not.toHaveBeenCalled();

    await act(async () => {

      await botaoSair.onPress();

    });

    await waitFor(() => {

      expect(fazerLogout)
        .toHaveBeenCalledTimes(1);

    });

  });

});


describe('Dashboard principal', () => {
  it('apresenta os cinco módulos e mantém os futuros indisponíveis', async () => {
    await renderizarHome();
    expect(screen.getByTestId('home-modulo-medicamentos')).toBeEnabled();
    for (const id of ['relatorios', 'contatos', 'historico', 'orientacoes']) {
      expect(screen.getByTestId(`home-modulo-${id}`)).toBeDisabled();
    }
    expect(screen.getAllByText('Em breve')).toHaveLength(4);
  });
});
