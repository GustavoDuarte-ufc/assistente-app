import React from 'react';

import { Alert } from 'react-native';

import {
  render,
  screen,
  fireEvent,
  waitFor,
  act
} from '@testing-library/react-native';

import MedicamentoScreen
  from '../../src/screens/MedicamentoScreen';

import { useAuth }
  from '../../src/contexts/AuthContext';

import * as medicamentoService
  from '../../src/services/medicamentoService';


// Mock do contexto de autenticação
jest.mock('../../src/contexts/AuthContext', () => ({
  useAuth: jest.fn()
}));


// Mock do serviço de medicamentos
jest.mock('../../src/services/medicamentoService', () => ({
  cadastrar: jest.fn(),
  buscar: jest.fn(),
  editar: jest.fn()
}));


// Mock da navegação
const navigation = {
  goBack: jest.fn(),
  navigate: jest.fn(),
  setOptions: jest.fn()
};

const usuario = {
  id: 'usuario123',
  nome: 'Usuário Teste'
};


const dados = {
  nome: 'Medicamento Teste',
  dosagem: 'Dosagem teste',
  horario: '08:00',
  observacoes: 'Observação teste'
};


const medicamento = {
  id: 1,
  usuario_id: usuario.id,
  ...dados
};


beforeEach(() => {

  jest.resetAllMocks();

  useAuth.mockReturnValue({
    usuario
  });

  medicamentoService.cadastrar.mockResolvedValue({
    id: 1,
    lembreteAgendado: true
  });

  medicamentoService.editar.mockResolvedValue({
    id: 1,
    lembreteAgendado: true
  });

  medicamentoService.buscar.mockResolvedValue(
    medicamento
  );

  jest.spyOn(Alert, 'alert')
    .mockImplementation(() => {});

});


afterEach(() => {

  jest.restoreAllMocks();

});

async function renderizarTela(medicamentoId) {

  const route = {
    params: medicamentoId === undefined
      ? {}
      : { medicamentoId }
  };

  return await render(
    <MedicamentoScreen
      navigation={navigation}
      route={route}
    />
  );

}


async function preencherMedicamento() {

  await fireEvent.changeText(
    screen.getByTestId('medicamento-nome'),
    dados.nome
  );

  await fireEvent.changeText(
    screen.getByTestId('medicamento-dosagem'),
    dados.dosagem
  );

  await fireEvent.changeText(
    screen.getByTestId('medicamento-horario'),
    dados.horario
  );

  await fireEvent.changeText(
    screen.getByTestId('medicamento-observacoes'),
    dados.observacoes
  );

}


describe('MedicamentoScreen', () => {

  // TESTE 1 - Renderização
  test('Deve renderizar os campos de cadastro', async () => {

    await renderizarTela();

    expect(
      screen.getByTestId('medicamento-nome')
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId('medicamento-dosagem')
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId('medicamento-horario')
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId('medicamento-observacoes')
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId('medicamento-salvar')
    ).toBeOnTheScreen();

    expect(medicamentoService.buscar)
      .not.toHaveBeenCalled();

  });


  // TESTE 2 - Cadastro com sucesso
  test('Deve cadastrar um medicamento com sucesso', async () => {

    await renderizarTela();

    await preencherMedicamento();

    await fireEvent.press(
      screen.getByTestId('medicamento-salvar')
    );

    await waitFor(() => {

      expect(medicamentoService.cadastrar)
        .toHaveBeenCalledWith(
          usuario.id,
          dados
        );

      expect(medicamentoService.cadastrar)
        .toHaveBeenCalledTimes(1);

      expect(navigation.goBack)
        .toHaveBeenCalledTimes(1);

    });

    expect(medicamentoService.editar)
      .not.toHaveBeenCalled();

  });


  // TESTE 3 - Erro ao cadastrar
  test('Deve apresentar um alerta quando o cadastro falhar', async () => {

    medicamentoService.cadastrar.mockRejectedValue(
      new Error('Horário inválido.')
    );

    await renderizarTela();

    await preencherMedicamento();

    await fireEvent.press(
      screen.getByTestId('medicamento-salvar')
    );

    await waitFor(() => {

      expect(Alert.alert)
        .toHaveBeenCalled();

    });

    expect(
      Alert.alert.mock.calls[0][1]
    ).toContain('Horário inválido.');

    expect(navigation.goBack)
      .not.toHaveBeenCalled();

    expect(
      screen.getByTestId('medicamento-salvar')
    ).toBeEnabled();

  });


  // TESTE 4 - Cadastro sem lembrete
  test('Deve informar quando o medicamento for salvo sem lembrete', async () => {

    medicamentoService.cadastrar.mockResolvedValue({
      id: 1,
      lembreteAgendado: false
    });

    await renderizarTela();

    await preencherMedicamento();

    await fireEvent.press(
      screen.getByTestId('medicamento-salvar')
    );

    await waitFor(() => {

      expect(Alert.alert)
        .toHaveBeenCalled();

    });

    const chamada = Alert.alert.mock.calls[0];

    expect(chamada[0])
      .toBe('Medicamento salvo');

    expect(chamada[1])
      .toContain('o lembrete não foi programado');

    expect(navigation.goBack)
      .not.toHaveBeenCalled();

    const botoes = chamada[2];

    expect(botoes)
      .toHaveLength(1);

    const botaoConfirmacao = botoes[0];

    expect(botaoConfirmacao.onPress)
      .toEqual(expect.any(Function));

    await act(async () => {

      botaoConfirmacao.onPress();

    });

    expect(navigation.goBack)
      .toHaveBeenCalledTimes(1);

  });


  // TESTE 5 - Carregamento para edição
  test('Deve carregar os dados do medicamento para edição', async () => {

    await renderizarTela(1);

    await waitFor(() => {

      expect(medicamentoService.buscar)
        .toHaveBeenCalledWith(
          usuario.id,
          1
        );

      expect(
        screen.getByTestId('medicamento-nome')
      ).toHaveProp('value', dados.nome);

      expect(
        screen.getByTestId('medicamento-dosagem')
      ).toHaveProp('value', dados.dosagem);

      expect(
        screen.getByTestId('medicamento-horario')
      ).toHaveProp('value', dados.horario);

      expect(
        screen.getByTestId('medicamento-observacoes')
      ).toHaveProp('value', dados.observacoes);

    });

  });


  // TESTE 6 - Edição com sucesso
  test('Deve atualizar um medicamento existente', async () => {

    await renderizarTela(1);

    await waitFor(() => {

      expect(
        screen.getByTestId('medicamento-horario')
      ).toHaveProp('value', '08:00');

    });

    await fireEvent.changeText(
      screen.getByTestId('medicamento-horario'),
      '15:30'
    );

    await fireEvent.press(
      screen.getByTestId('medicamento-salvar')
    );

    await waitFor(() => {

      expect(medicamentoService.editar)
        .toHaveBeenCalledWith(
          usuario.id,
          1,
          {
            ...dados,
            horario: '15:30'
          }
        );

      expect(medicamentoService.editar)
        .toHaveBeenCalledTimes(1);

      expect(navigation.goBack)
        .toHaveBeenCalledTimes(1);

    });

    expect(medicamentoService.cadastrar)
      .not.toHaveBeenCalled();

  });


  // TESTE 7 - Falha no carregamento
  test('Deve impedir a edição quando o carregamento falhar', async () => {

    medicamentoService.buscar.mockRejectedValue(
      new Error('Medicamento não encontrado.')
    );

    await renderizarTela(1);

    await waitFor(() => {

      expect(medicamentoService.buscar)
        .toHaveBeenCalledWith(
          usuario.id,
          1
        );

    });

    const botaoSalvar = screen.queryByTestId(
      'medicamento-salvar'
    );

    if (botaoSalvar) {

      await fireEvent.press(botaoSalvar);

    }

    expect(medicamentoService.editar)
      .not.toHaveBeenCalled();

    expect(medicamentoService.cadastrar)
      .not.toHaveBeenCalled();

  });

});
