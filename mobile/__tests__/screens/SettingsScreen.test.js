import React from 'react';

import { Alert, Linking } from 'react-native';

import {
  render,
  screen,
  fireEvent,
  act,
  waitFor,
} from '@testing-library/react-native';

import SettingsScreen
  from '../../src/screens/SettingsScreen';

import { useAuth }
  from '../../src/contexts/AuthContext';

import { useCare }
  from '../../src/contexts/CareContext';

import {
  atualizarAgenda,
  importarAgendaAntiga,
} from '../../src/services/sharedAgendaService';

jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: () => null,
}));

jest.mock('../../src/contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('../../src/contexts/CareContext', () => ({
  useCare: jest.fn(),
}));

jest.mock('../../src/services/sharedAgendaService', () => ({
  atualizarAgenda: jest.fn(),
  importarAgendaAntiga: jest.fn(),
}));

const usuario = {
  id: 'a'.repeat(24),
  nome: 'Usuário Teste',
  email: 'teste@exemplo.com',
};

const idosoId = 'b'.repeat(24);

const idoso = {
  id: idosoId,
  nome: 'Pessoa Assistida',
};

const token = 'token-teste';

const ctx = {
  usuarioId: usuario.id,
  idosoId,
  papel: 'administrador',
};

const navigation = {
  navigate: jest.fn(),
};

const fazerLogout = jest.fn();

const resultadoSync = {
  enviados: 1,
  recebidos: true,
  conflitos: 0,
};

const resultadoImportacao = {
  importados: 3,
  ignorados: 1,
  invalidos: 0,
};

function configurarCare(administrador = true) {
  useCare.mockReturnValue({
    idoso,
    idosoId,
    administrador,
    papel: administrador
      ? 'administrador'
      : 'cuidador',
  });
}

async function abrirConfiguracoes() {
  return render(
    <SettingsScreen navigation={navigation} />
  );
}

async function pressionarOpcao(texto) {
  await fireEvent.press(
    screen.getByText(texto)
  );
}

async function pressionarBotaoAlerta(titulo, texto) {
  const chamada = [...Alert.alert.mock.calls]
    .reverse()
    .find(item => item[0] === titulo);

  expect(chamada).toBeDefined();

  const botao = chamada[2].find(
    item => item.text === texto
  );

  expect(botao).toBeDefined();

  await act(async () => {
    await botao.onPress?.();
  });
}

beforeEach(() => {
  jest.resetAllMocks();

  jest.spyOn(Alert, 'alert')
    .mockImplementation(() => {});

  jest.spyOn(Linking, 'openSettings')
    .mockResolvedValue(undefined);

  fazerLogout.mockResolvedValue(undefined);

  useAuth.mockReturnValue({
    usuario,
    sessao: { token },
    fazerLogout,
  });

  configurarCare();

  atualizarAgenda.mockResolvedValue(
    resultadoSync
  );

  importarAgendaAntiga.mockResolvedValue(
    resultadoImportacao
  );
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('SettingsScreen', () => {

  test('T01 - Apresenta nome do usuário', async () => {
    await abrirConfiguracoes();

    expect(
      screen.getByText('Usuário Teste')
    ).toBeTruthy();
  });

  test('T02 - Identifica administrador', async () => {
    await abrirConfiguracoes();

    expect(
      screen.getByText('Administrador')
    ).toBeTruthy();

    expect(
      screen.queryByText('Cuidador')
    ).toBeNull();
  });

  test('T03 - Identifica cuidador comum', async () => {
    configurarCare(false);

    await abrirConfiguracoes();

    expect(
      screen.getByText('Cuidador')
    ).toBeTruthy();

    expect(
      screen.queryByText('Administrador')
    ).toBeNull();
  });

  test('T04 - Apresenta informações da conta', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao('Minha conta');

    expect(Alert.alert).toHaveBeenCalledWith(
      'Minha conta',
      `${usuario.nome}\n${usuario.email}`
    );
  });

  test('T05 - Apresenta informações da pessoa assistida', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao('Pessoa assistida');

    expect(Alert.alert).toHaveBeenCalledWith(
      'Pessoa assistida',
      idoso.nome
    );
  });

  test('T06 - Administrador acessa equipe de cuidadores', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao(
      'Equipe de cuidadores'
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith('CareTeam');
  });

  test('T07 - Cuidador acessa equipe de cuidadores', async () => {
    configurarCare(false);

    await abrirConfiguracoes();

    await pressionarOpcao(
      'Equipe de cuidadores'
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith('CareTeam');
  });

  test('T08 - Administrador acessa gerenciamento de convites', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao(
      'Gerenciar convites'
    );

    expect(navigation.navigate)
      .toHaveBeenCalledWith('CareInvitations');
  });

  test('T09 - Cuidador não acessa gerenciamento de convites', async () => {
    configurarCare(false);

    await abrirConfiguracoes();

    expect(
      screen.queryByText('Gerenciar convites')
    ).toBeNull();
  });

  test('T10 - Abre configurações de notificações do dispositivo', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao('Notificações');

    expect(Linking.openSettings)
      .toHaveBeenCalledTimes(1);
  });

  test('T11 - Administrador sincroniza manualmente', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao('Sincronizar dados');

    expect(atualizarAgenda)
      .toHaveBeenCalledWith(ctx, token);

    expect(Alert.alert).toHaveBeenCalledWith(
      'Sincronização',
      'Agenda atualizada.'
    );
  });

  test('T12 - Cuidador sincroniza manualmente', async () => {
    configurarCare(false);

    await abrirConfiguracoes();

    await pressionarOpcao('Sincronizar dados');

    expect(atualizarAgenda)
      .toHaveBeenCalledWith(
        {
          ...ctx,
          papel: 'cuidador',
        },
        token
      );
  });

  test('T13 - Apresenta aviso quando sincronização não é concluída', async () => {
    atualizarAgenda.mockResolvedValueOnce({
      enviados: 0,
      recebidos: false,
      conflitos: 0,
    });

    await abrirConfiguracoes();

    await pressionarOpcao('Sincronizar dados');

    expect(Alert.alert).toHaveBeenCalledWith(
      'Sincronização',
      'Não foi possível atualizar agora. Verifique sua conexão.'
    );
  });

  test('T14 - Trata erro durante sincronização', async () => {
    atualizarAgenda.mockRejectedValueOnce(
      Error('Falha na sincronização.')
    );

    await abrirConfiguracoes();

    await pressionarOpcao('Sincronizar dados');

    expect(Alert.alert).toHaveBeenCalledWith(
      'Atenção',
      'Falha na sincronização.'
    );
  });

  test('T15 - Administrador visualiza importação', async () => {
    await abrirConfiguracoes();

    expect(
      screen.getByText('Importar medicamentos')
    ).toBeTruthy();
  });

  test('T16 - Cuidador não visualiza importação', async () => {
    configurarCare(false);

    await abrirConfiguracoes();

    expect(
      screen.queryByText('Importar medicamentos')
    ).toBeNull();

    expect(importarAgendaAntiga)
      .not.toHaveBeenCalled();
  });

  test('T17 - Solicita confirmação antes de importar', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao(
      'Importar medicamentos'
    );

    expect(Alert.alert).toHaveBeenCalledWith(
      'Importar medicamentos',
      expect.any(String),
      expect.arrayContaining([
        expect.objectContaining({
          text: 'Cancelar',
        }),
        expect.objectContaining({
          text: 'Importar',
        }),
      ])
    );

    expect(importarAgendaAntiga)
      .not.toHaveBeenCalled();
  });

  test('T18 - Cancelar importação não altera agenda', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao(
      'Importar medicamentos'
    );

    await pressionarBotaoAlerta(
      'Importar medicamentos',
      'Cancelar'
    );

    expect(importarAgendaAntiga)
      .not.toHaveBeenCalled();

    expect(atualizarAgenda)
      .not.toHaveBeenCalled();
  });

  test('T19 - Importa medicamentos após confirmação', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao(
      'Importar medicamentos'
    );

    await pressionarBotaoAlerta(
      'Importar medicamentos',
      'Importar'
    );

    expect(importarAgendaAntiga)
      .toHaveBeenCalledWith(ctx);

    expect(Alert.alert).toHaveBeenCalledWith(
      'Importação concluída',
      'Importados: 3\nJá importados: 1\nInválidos: 0'
    );

    expect(atualizarAgenda)
      .toHaveBeenCalledWith(ctx, token);
  });

  test('T20 - Apresenta resultado de importação repetida', async () => {
    importarAgendaAntiga.mockResolvedValueOnce({
      importados: 0,
      ignorados: 3,
      invalidos: 0,
    });

    await abrirConfiguracoes();

    await pressionarOpcao(
      'Importar medicamentos'
    );

    await pressionarBotaoAlerta(
      'Importar medicamentos',
      'Importar'
    );

    expect(Alert.alert).toHaveBeenCalledWith(
      'Importação concluída',
      'Importados: 0\nJá importados: 3\nInválidos: 0'
    );
  });

  test('T21 - Importação local conclui mesmo quando sincronização falha', async () => {
    atualizarAgenda.mockRejectedValueOnce(
      Error('Sem conexão.')
    );

    await abrirConfiguracoes();

    await pressionarOpcao(
      'Importar medicamentos'
    );

    await pressionarBotaoAlerta(
      'Importar medicamentos',
      'Importar'
    );

    expect(importarAgendaAntiga)
      .toHaveBeenCalledWith(ctx);

    expect(Alert.alert).toHaveBeenCalledWith(
      'Importação concluída',
      expect.stringContaining('Importados: 3')
    );

    expect(atualizarAgenda)
      .toHaveBeenCalledWith(ctx, token);

    expect(Alert.alert).not.toHaveBeenCalledWith(
      'Atenção',
      'Sem conexão.'
    );
  });

  test('T22 - Trata falha durante importação', async () => {
    importarAgendaAntiga.mockRejectedValueOnce(
      Error('Falha na importação.')
    );

    await abrirConfiguracoes();

    await pressionarOpcao(
      'Importar medicamentos'
    );

    await pressionarBotaoAlerta(
      'Importar medicamentos',
      'Importar'
    );

    expect(Alert.alert).toHaveBeenCalledWith(
      'Atenção',
      'Falha na importação.'
    );

    expect(atualizarAgenda)
      .not.toHaveBeenCalled();
  });

  test('T23 - Solicita confirmação antes de sair', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao('Sair da conta');

    expect(Alert.alert).toHaveBeenCalledWith(
      'Sair da conta',
      'Seus lembretes serão interrompidos até você entrar novamente.',
      expect.arrayContaining([
        expect.objectContaining({
          text: 'Cancelar',
          style: 'cancel',
        }),
        expect.objectContaining({
          text: 'Sair',
          style: 'destructive',
        }),
      ])
    );

    expect(fazerLogout)
      .not.toHaveBeenCalled();
  });

  test('T24 - Cancelar logout preserva sessão', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao('Sair da conta');

    await pressionarBotaoAlerta(
      'Sair da conta',
      'Cancelar'
    );

    expect(fazerLogout)
      .not.toHaveBeenCalled();
  });

  test('T25 - Encerra sessão após confirmação', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao('Sair da conta');

    await pressionarBotaoAlerta(
      'Sair da conta',
      'Sair'
    );

    expect(fazerLogout)
      .toHaveBeenCalledTimes(1);
  });

  test('T26 - Cuidador também pode encerrar sessão', async () => {
    configurarCare(false);

    await abrirConfiguracoes();

    await pressionarOpcao('Sair da conta');

    await pressionarBotaoAlerta(
      'Sair da conta',
      'Sair'
    );

    expect(fazerLogout)
      .toHaveBeenCalledTimes(1);
  });

  test('T27 - Apresenta mensagem quando logout falha', async () => {
    fazerLogout.mockRejectedValueOnce(
      Error('Falha ao encerrar sessão.')
    );

    await abrirConfiguracoes();

    await pressionarOpcao('Sair da conta');

    await pressionarBotaoAlerta(
      'Sair da conta',
      'Sair'
    );

    expect(Alert.alert).toHaveBeenCalledWith(
      'Atenção',
      'Falha ao encerrar sessão.'
    );
  });

  test('T28 - Trata falha ao abrir configurações do dispositivo', async () => {
    Linking.openSettings.mockRejectedValueOnce(
      Error('Configurações indisponíveis.')
    );

    await abrirConfiguracoes();

    await pressionarOpcao('Notificações');

    expect(Alert.alert).toHaveBeenCalledWith(
      'Atenção',
      'Configurações indisponíveis.'
    );
  });

  test('T29 - Bloqueia operações simultâneas durante sincronização', async () => {
    let finalizarSincronizacao;

    const sincronizacaoPendente = new Promise(resolve => {
      finalizarSincronizacao = resolve;
    });

    atualizarAgenda.mockReturnValueOnce(
      sincronizacaoPendente
    );

    await abrirConfiguracoes();

    // Inicia a operação sem aguardar sua conclusão.
    const eventoSincronizacao = fireEvent.press(
      screen.getByText('Sincronizar dados')
    );

    try {
      await waitFor(() => {
        expect(atualizarAgenda)
          .toHaveBeenCalledTimes(1);
      });

      // Verifica se os botões estão desabilitados
      // enquanto a sincronização está em andamento.
      await waitFor(() => {
        expect(
          screen.getByRole('button', {
            name: 'Sincronizar dados',
          })
        ).toBeDisabled();

        expect(
          screen.getByRole('button', {
            name: 'Sair da conta',
          })
        ).toBeDisabled();

        expect(
          screen.getByRole('button', {
            name: 'Importar medicamentos',
          })
        ).toBeDisabled();
      });

      expect(atualizarAgenda)
        .toHaveBeenCalledTimes(1);

      expect(fazerLogout)
        .not.toHaveBeenCalled();

      expect(importarAgendaAntiga)
        .not.toHaveBeenCalled();

      expect(Alert.alert)
        .not.toHaveBeenCalled();

    } finally {
      // Libera a Promise antes de aguardar o evento.
      finalizarSincronizacao(resultadoSync);

      await eventoSincronizacao;
    }

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Sincronização',
        'Agenda atualizada.'
      );

      expect(
        screen.getByRole('button', {
          name: 'Sincronizar dados',
        })
      ).not.toBeDisabled();

      expect(
        screen.getByRole('button', {
          name: 'Sair da conta',
        })
      ).not.toBeDisabled();
    });
  });

  test('T30 - Libera interface após sincronização', async () => {
    await abrirConfiguracoes();

    await pressionarOpcao('Sincronizar dados');

    await pressionarOpcao('Sincronizar dados');

    expect(atualizarAgenda)
      .toHaveBeenCalledTimes(2);
  });

});