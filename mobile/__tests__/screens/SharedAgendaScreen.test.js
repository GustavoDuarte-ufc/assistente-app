import React from 'react';

import { Alert } from 'react-native';

import {
  render,
  screen,
  fireEvent,
  act,
  waitFor,
} from '@testing-library/react-native';

import SharedAgendaScreen
  from '../../src/screens/SharedAgendaScreen';

import { useAuth }
  from '../../src/contexts/AuthContext';

import { useCare }
  from '../../src/contexts/CareContext';

import { useSharedAgenda }
  from '../../src/hooks/useSharedAgenda';

import * as service
  from '../../src/services/sharedAgendaService';

import * as Network from 'expo-network';
import * as Crypto from 'expo-crypto';

jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: () => null,
}));

jest.mock('expo-crypto', () => ({
  randomUUID: jest.fn(),
}));

jest.mock('expo-network', () => ({
  getNetworkStateAsync: jest.fn(),
}));

jest.mock('../../src/contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('../../src/contexts/CareContext', () => ({
  useCare: jest.fn(),
}));

jest.mock('../../src/hooks/useSharedAgenda', () => ({
  useSharedAgenda: jest.fn(),
}));

jest.mock('../../src/services/sharedAgendaService', () => ({
  cadastrarMedicamentoCompartilhado: jest.fn(),
  editarMedicamentoCompartilhado: jest.fn(),
  excluirMedicamentoCompartilhado: jest.fn(),
  alterarPreferenciaLembrete: jest.fn(),
  atualizarAgenda: jest.fn(),
  consultarConflito: jest.fn(),
  resolverConflitoComServidor: jest.fn(),
  resolverConflitoComLocal: jest.fn(),
  importarAgendaAntiga: jest.fn(),
}));

jest.mock('../../src/components/SharedMedicationForm', () => {
  const React = require('react');

  const {
    View,
    Text,
    TouchableOpacity,
  } = require('react-native');

  return {
    __esModule: true,

    default: ({
      visivel,
      medicamento,
      ocupado,
      onSalvar,
      onFechar,
    }) => {
      if (!visivel) return null;

      return (
        <View>
          <Text>
            {medicamento
              ? 'Formulário de edição'
              : 'Formulário de cadastro'}
          </Text>

          <TouchableOpacity
            disabled={ocupado}
            onPress={() =>
              onSalvar({
                nome: 'Medicamento Teste',
                dosagem: '10 mg',
                horario: '09:00',
                observacoes: '',
              })
            }
          >
            <Text>Salvar formulário</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onFechar}>
            <Text>Cancelar formulário</Text>
          </TouchableOpacity>
        </View>
      );
    },
  };
});

const usuario = {
  id: 'a'.repeat(24),
  nome: 'Usuário Teste',
};

const idosoId = 'b'.repeat(24);

const token = 'token-teste';

const clientId =
  '12345678-1234-4234-8234-123456789abc';

const ctx = {
  usuarioId: usuario.id,
  idosoId,
  papel: 'administrador',
};

const medicamento = {
  client_id: clientId,
  nome: 'Medicamento Teste',
  dosagem: '10 mg',
  horario: '08:00',
  observacoes: '',
  estado: 'sincronizado',
  versao: 1,
  excluido_em: null,
  lembreteAtivo: false,
};

const dadosFormulario = {
  nome: 'Medicamento Teste',
  dosagem: '10 mg',
  horario: '09:00',
  observacoes: '',
};

const medicamentoConflito = {
  ...medicamento,
  estado: 'conflito',
};

const medicamentoRemoto = {
  id: 'c'.repeat(24),
  idosoId,
  clientId,
  nome: 'Medicamento Teste',
  dosagem: '20 mg',
  horario: '10:00',
  observacoes: '',
  versao: 2,
  excluidoEm: null,
};

const resultadoSync = {
  enviados: 1,
  recebidos: true,
  conflitos: 0,
};

const recarregar = jest.fn();

function configurarAgenda(alteracoes = {}) {
  useSharedAgenda.mockReturnValue({
    medicamentos: [medicamento],
    carregando: false,
    erro: null,
    recarregar,
    ...alteracoes,
  });
}

function configurarCare(
  administrador = true,
  modoOffline = false
) {
  useCare.mockReturnValue({
    idosoId,
    papel: administrador
      ? 'administrador'
      : 'cuidador',
    administrador,
    modoOffline,
  });
}

function configurarOffline() {
  Network.getNetworkStateAsync.mockResolvedValue({
    isConnected: false,
    isInternetReachable: false,
  });

  configurarCare(true, true);
}

function configurarConflito(
  remoto = medicamentoRemoto
) {
  configurarAgenda({
    medicamentos: [medicamentoConflito],
  });

  service.consultarConflito.mockResolvedValue({
    local: medicamentoConflito,
    remoto,
  });
}

async function abrirAgenda() {
  return render(<SharedAgendaScreen />);
}

async function abrirFormularioCadastro() {
  await fireEvent.press(
    screen.getByText('+ Medicamento')
  );
}

async function salvarFormulario() {
  await fireEvent.press(
    screen.getByText('Salvar formulário')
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

async function confirmarExclusao() {
  await fireEvent.press(
    screen.getByLabelText(
      'Excluir Medicamento Teste'
    )
  );

  await pressionarBotaoAlerta(
    'Excluir medicamento',
    'Excluir'
  );
}

async function abrirConflito() {
  await fireEvent.press(
    screen.getByText('Resolver conflito')
  );

  await waitFor(() => {
    expect(Alert.alert).toHaveBeenCalledWith(
      'Resolver conflito',
      expect.any(String),
      expect.any(Array)
    );
  });
}

beforeEach(() => {
  jest.resetAllMocks();

  Crypto.randomUUID.mockReturnValue(clientId);

  jest.spyOn(Alert, 'alert')
    .mockImplementation(() => {});

  useAuth.mockReturnValue({
    usuario,
    sessao: { token },
  });

  configurarCare();

  recarregar.mockResolvedValue(undefined);

  configurarAgenda();

  Network.getNetworkStateAsync.mockResolvedValue({
    isConnected: true,
    isInternetReachable: true,
  });

  service.cadastrarMedicamentoCompartilhado
    .mockResolvedValue(clientId);

  service.editarMedicamentoCompartilhado
    .mockResolvedValue(undefined);

  service.excluirMedicamentoCompartilhado
    .mockResolvedValue(undefined);

  service.alterarPreferenciaLembrete
    .mockResolvedValue(undefined);

  service.atualizarAgenda
    .mockResolvedValue(resultadoSync);

  service.resolverConflitoComServidor
    .mockResolvedValue(undefined);

  service.resolverConflitoComLocal
    .mockResolvedValue(undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('SharedAgendaScreen', () => {
  test('T01 - Apresenta os medicamentos', async () => {
    await abrirAgenda();

    expect(
      screen.getByText('Agenda diária')
    ).toBeTruthy();

    expect(
      screen.getByText('Medicamento Teste')
    ).toBeTruthy();

    expect(
      screen.getByText('10 mg')
    ).toBeTruthy();

    expect(
      screen.getByText('08:00')
    ).toBeTruthy();
  });

  test('T02 - Apresenta agenda vazia', async () => {
    configurarAgenda({
      medicamentos: [],
    });

    await abrirAgenda();

    expect(
      screen.getByText(
        'Nenhum medicamento cadastrado.'
      )
    ).toBeTruthy();
  });

  test('T03 - Não apresenta agenda vazia durante carregamento', async () => {
    configurarAgenda({
      medicamentos: [],
      carregando: true,
    });

    await abrirAgenda();

    expect(
      screen.queryByText(
        'Nenhum medicamento cadastrado.'
      )
    ).toBeNull();
  });

  test('T04 - Apresenta erros da agenda', async () => {
    configurarAgenda({
      erro: 'Falha ao carregar agenda.',
    });

    await abrirAgenda();

    expect(
      screen.getByText(
        'Falha ao carregar agenda.'
      )
    ).toBeTruthy();
  });

  test('T05 - Administrador cadastra medicamento', async () => {
    await abrirAgenda();

    await abrirFormularioCadastro();

    expect(
      screen.getByText('Formulário de cadastro')
    ).toBeTruthy();

    await salvarFormulario();

    expect(
      service.cadastrarMedicamentoCompartilhado
    ).toHaveBeenCalledWith(
      ctx,
      clientId,
      dadosFormulario
    );

    await waitFor(() => {
      expect(service.atualizarAgenda)
        .toHaveBeenCalledWith(ctx, token);
    });
  });

  test('T06 - Administrador edita medicamento', async () => {
    await abrirAgenda();

    await fireEvent.press(
      screen.getByLabelText(
        'Editar Medicamento Teste'
      )
    );

    expect(
      screen.getByText('Formulário de edição')
    ).toBeTruthy();

    await salvarFormulario();

    expect(
      service.editarMedicamentoCompartilhado
    ).toHaveBeenCalledWith(
      ctx,
      clientId,
      dadosFormulario
    );

    await waitFor(() => {
      expect(service.atualizarAgenda)
        .toHaveBeenCalledWith(ctx, token);
    });
  });

  test('T07 - Solicita confirmação antes de excluir', async () => {
    await abrirAgenda();

    await fireEvent.press(
      screen.getByLabelText(
        'Excluir Medicamento Teste'
      )
    );

    expect(Alert.alert).toHaveBeenCalledWith(
      'Excluir medicamento',
      expect.any(String),
      expect.arrayContaining([
        expect.objectContaining({
          text: 'Cancelar',
        }),
        expect.objectContaining({
          text: 'Excluir',
          style: 'destructive',
        }),
      ])
    );

    expect(
      service.excluirMedicamentoCompartilhado
    ).not.toHaveBeenCalled();
  });

  test('T08 - Exclui medicamento após confirmação', async () => {
    await abrirAgenda();

    await confirmarExclusao();

    expect(
      service.excluirMedicamentoCompartilhado
    ).toHaveBeenCalledWith(ctx, clientId);

    await waitFor(() => {
      expect(service.atualizarAgenda)
        .toHaveBeenCalledWith(ctx, token);
    });
  });

  test('T09 - Cuidador não pode alterar medicamentos', async () => {
    configurarCare(false);

    await abrirAgenda();

    expect(
      screen.getByText('Medicamento Teste')
    ).toBeTruthy();

    expect(
      screen.queryByText('+ Medicamento')
    ).toBeNull();

    expect(
      screen.queryByText('Editar')
    ).toBeNull();

    expect(
      screen.queryByText('Excluir')
    ).toBeNull();
  });

  test('T10 - Cuidador pode configurar seu lembrete', async () => {
    configurarCare(false);

    await abrirAgenda();

    await fireEvent(
      screen.getByLabelText(
        'Lembrete de Medicamento Teste'
      ),
      'valueChange',
      true
    );

    expect(
      service.alterarPreferenciaLembrete
    ).toHaveBeenCalledWith(
      {
        ...ctx,
        papel: 'cuidador',
      },
      clientId,
      true
    );
  });

  test('T11 - Permite cadastrar offline', async () => {
    configurarOffline();

    await abrirAgenda();

    await abrirFormularioCadastro();
    await salvarFormulario();

    expect(
      service.cadastrarMedicamentoCompartilhado
    ).toHaveBeenCalledWith(
      ctx,
      clientId,
      dadosFormulario
    );

    expect(service.atualizarAgenda)
      .not.toHaveBeenCalled();
  });

  test('T12 - Permite editar medicamento pendente offline', async () => {
    configurarOffline();

    configurarAgenda({
      medicamentos: [{
        ...medicamento,
        estado: 'pendente',
        versao: 0,
      }],
    });

    await abrirAgenda();

    expect(
      screen.getByText('Aguardando atualização')
    ).toBeTruthy();

    await fireEvent.press(
      screen.getByLabelText(
        'Editar Medicamento Teste'
      )
    );

    await salvarFormulario();

    expect(
      service.editarMedicamentoCompartilhado
    ).toHaveBeenCalledWith(
      ctx,
      clientId,
      dadosFormulario
    );

    expect(service.atualizarAgenda)
      .not.toHaveBeenCalled();
  });

  test('T13 - Permite excluir medicamento pendente offline', async () => {
    configurarOffline();

    configurarAgenda({
      medicamentos: [{
        ...medicamento,
        estado: 'pendente',
        versao: 0,
      }],
    });

    await abrirAgenda();

    await confirmarExclusao();

    expect(
      service.excluirMedicamentoCompartilhado
    ).toHaveBeenCalledWith(ctx, clientId);

    expect(service.atualizarAgenda)
      .not.toHaveBeenCalled();
  });

  test('T14 - Não apresenta botão antigo de sincronização', async () => {
    await abrirAgenda();

    expect(
      screen.queryByText('Sincronizar agenda')
    ).toBeNull();
  });

  test('T15 - Não bloqueia interface durante sincronização após cadastro', async () => {
    let finalizarSincronizacao;

    service.atualizarAgenda.mockReturnValueOnce(
      new Promise(resolve => {
        finalizarSincronizacao = resolve;
      })
    );

    try {
      await abrirAgenda();

      await abrirFormularioCadastro();
      await salvarFormulario();

      await waitFor(() => {
        expect(service.atualizarAgenda)
          .toHaveBeenCalled();
      });

      await abrirFormularioCadastro();

      expect(
        screen.getByText('Formulário de cadastro')
      ).toBeTruthy();

    } finally {
      await act(async () => {
        finalizarSincronizacao(resultadoSync);
      });
    }
  });

  test('T16 - Apresenta conflito e bloqueia alterações', async () => {
    configurarConflito();

    await abrirAgenda();

    expect(
      screen.getByText(
        /Existem alterações divergentes neste medicamento/
      )
    ).toBeTruthy();

    expect(
      screen.getByText('Resolver conflito')
    ).toBeTruthy();

    expect(
      screen.queryByText('Editar')
    ).toBeNull();

    expect(
      screen.queryByText('Excluir')
    ).toBeNull();
  });

  test('T17 - Administrador pode desativar seu lembrete', async () => {
    configurarAgenda({
      medicamentos: [{
        ...medicamento,
        lembreteAtivo: true,
      }],
    });

    await abrirAgenda();

    await fireEvent(
      screen.getByLabelText(
        'Lembrete de Medicamento Teste'
      ),
      'valueChange',
      false
    );

    expect(
      service.alterarPreferenciaLembrete
    ).toHaveBeenCalledWith(
      ctx,
      clientId,
      false
    );
  });

  test('T18 - Cancelar exclusão preserva medicamento', async () => {
    await abrirAgenda();

    await fireEvent.press(
      screen.getByText('Excluir')
    );

    await pressionarBotaoAlerta(
      'Excluir medicamento',
      'Cancelar'
    );

    expect(
      service.excluirMedicamentoCompartilhado
    ).not.toHaveBeenCalled();
  });

  test('T19 - Cancelar formulário não cadastra medicamento', async () => {
    await abrirAgenda();

    await abrirFormularioCadastro();

    await fireEvent.press(
      screen.getByText('Cancelar formulário')
    );

    expect(
      screen.queryByText('Formulário de cadastro')
    ).toBeNull();

    expect(
      service.cadastrarMedicamentoCompartilhado
    ).not.toHaveBeenCalled();
  });

  test('T20 - Apresenta falha de cadastro', async () => {
    service.cadastrarMedicamentoCompartilhado
      .mockRejectedValueOnce(
        Error('Falha ao cadastrar.')
      );

    await abrirAgenda();

    await abrirFormularioCadastro();
    await salvarFormulario();

    expect(Alert.alert).toHaveBeenCalledWith(
      'Atenção',
      'Falha ao cadastrar.'
    );

    expect(service.atualizarAgenda)
      .not.toHaveBeenCalled();
  });

  test('T21 - Apresenta aviso offline', async () => {
    configurarOffline();

    await abrirAgenda();

    expect(
      screen.getByText(
        /Dados salvos no dispositivo/
      )
    ).toBeTruthy();
  });

  test('T22 - Cuidador não resolve conflitos', async () => {
    configurarCare(false);
    configurarConflito();

    await abrirAgenda();

    expect(
      screen.getByText(
        /Existem alterações divergentes/
      )
    ).toBeTruthy();

    expect(
      screen.queryByText('Resolver conflito')
    ).toBeNull();
  });

  test('T23 - Consulta versões do conflito', async () => {
    configurarConflito();

    await abrirAgenda();
    await abrirConflito();

    expect(
      service.consultarConflito
    ).toHaveBeenCalledWith(
      ctx,
      token,
      medicamentoConflito
    );

    expect(Alert.alert).toHaveBeenCalledWith(
      'Resolver conflito',
      expect.stringContaining('VERSÃO LOCAL'),
      expect.any(Array)
    );

    expect(Alert.alert).toHaveBeenCalledWith(
      'Resolver conflito',
      expect.stringContaining('VERSÃO DO SERVIDOR'),
      expect.any(Array)
    );
  });

  test('T24 - Permite aceitar versão do servidor', async () => {
    configurarConflito();

    await abrirAgenda();
    await abrirConflito();

    await pressionarBotaoAlerta(
      'Resolver conflito',
      'Usar servidor'
    );

    expect(
      service.resolverConflitoComServidor
    ).toHaveBeenCalledWith(
      ctx,
      medicamentoRemoto,
      token
    );

    expect(
      service.resolverConflitoComLocal
    ).not.toHaveBeenCalled();
  });

  test('T25 - Permite manter versão local', async () => {
    configurarConflito();

    await abrirAgenda();
    await abrirConflito();

    await pressionarBotaoAlerta(
      'Resolver conflito',
      'Manter local'
    );

    expect(
      service.resolverConflitoComLocal
    ).toHaveBeenCalledWith(
      ctx,
      medicamentoRemoto,
      token
    );

    expect(
      service.resolverConflitoComServidor
    ).not.toHaveBeenCalled();
  });

  test('T26 - Cancelar resolução preserva conflito', async () => {
    configurarConflito();

    await abrirAgenda();
    await abrirConflito();

    await pressionarBotaoAlerta(
      'Resolver conflito',
      'Cancelar'
    );

    expect(
      service.resolverConflitoComLocal
    ).not.toHaveBeenCalled();

    expect(
      service.resolverConflitoComServidor
    ).not.toHaveBeenCalled();
  });

  test('T27 - Não permite manter versão local quando servidor excluiu medicamento', async () => {
    configurarConflito({
      ...medicamentoRemoto,
      excluidoEm: '2026-12-04T12:00:00Z',
    });

    await abrirAgenda();
    await abrirConflito();

    const chamada = Alert.alert.mock.calls.find(
      item => item[0] === 'Resolver conflito'
    );

    const botoes = chamada[2];

    expect(
      botoes.some(
        botao => botao.text === 'Manter local'
      )
    ).toBe(false);

    expect(
      botoes.some(
        botao => botao.text === 'Usar servidor'
      )
    ).toBe(true);
  });

  test('T28 - Apresenta erro ao consultar conflito offline', async () => {
    configurarOffline();
    configurarConflito();

    service.consultarConflito.mockRejectedValueOnce(
      Error('Conexão necessária.')
    );

    await abrirAgenda();

    await fireEvent.press(
      screen.getByText('Resolver conflito')
    );

    expect(Alert.alert).toHaveBeenCalledWith(
      'Atenção',
      'Conexão necessária.'
    );

    expect(
      service.resolverConflitoComServidor
    ).not.toHaveBeenCalled();

    expect(
      service.resolverConflitoComLocal
    ).not.toHaveBeenCalled();
  });

  test('T29 - Cuidador offline não pode alterar medicamentos', async () => {
    configurarOffline();
    configurarCare(false, true);

    await abrirAgenda();

    expect(
      screen.getByText('Medicamento Teste')
    ).toBeTruthy();

    expect(
      screen.queryByText('+ Medicamento')
    ).toBeNull();

    expect(
      screen.queryByText('Editar')
    ).toBeNull();

    expect(
      screen.queryByText('Excluir')
    ).toBeNull();
  });

  test('T30 - Medicamento com erro não permite alterações diretas', async () => {
    configurarAgenda({
      medicamentos: [{
        ...medicamento,
        estado: 'erro',
      }],
    });

    await abrirAgenda();

    expect(
      screen.getByText('Aguardando atualização')
    ).toBeTruthy();

    expect(
      screen.queryByText('Editar')
    ).toBeNull();

    expect(
      screen.queryByText('Excluir')
    ).toBeNull();
  });
});