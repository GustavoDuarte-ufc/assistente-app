
import React from 'react';

import {
  render,
  screen,
  fireEvent
} from '@testing-library/react-native';

import MedicamentoCard
  from '../../src/components/MedicamentoCard';

let medicamento;

let onEditar;

let onExcluir;

beforeEach(() => {

  medicamento = {

    id: 1,

    usuario_id: 'usuario123',

    nome: 'Medicamento Teste',

    dosagem: 'Dosagem teste',

    horario: '08:00',

    observacoes: 'Observação de teste',

    notificacao_id: 'medicamento-usuario123-1'

  };

  onEditar = jest.fn();

  onExcluir = jest.fn();

});

async function renderizarCard() {

  return await render(

    <MedicamentoCard
      medicamento={medicamento}
      onEditar={onEditar}
      onExcluir={onExcluir}
    />

  );

}


describe('MedicamentoCard', () => {

  test('Deve apresentar os dados do medicamento', async () => {

    await renderizarCard();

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
      screen.getByText(/Observação de teste/)
    ).toBeOnTheScreen();

  });

    test('Deve informar que o lembrete está programado', async () => {

    await renderizarCard();

    expect(
        screen.getByText('Lembrete programado')
    ).toBeOnTheScreen();

    });

    test('Deve informar que o lembrete está pendente', async () => {

    medicamento.notificacao_id = null;

    await renderizarCard();

    expect(
        screen.getByText('Lembrete pendente')
    ).toBeOnTheScreen();

    });


    test('Deve chamar onEditar com o ID correto', async () => {

    await renderizarCard();

    const botao = screen.getByRole('button', {

        name: 'Editar Medicamento Teste'

    });

    await fireEvent.press(botao);

    expect(onEditar)
        .toHaveBeenCalledTimes(1);

    expect(onEditar)
        .toHaveBeenCalledWith(1);

    expect(onExcluir)
        .not.toHaveBeenCalled();

    });

    test('Deve chamar onExcluir com o ID correto', async () => {

    await renderizarCard();

    const botao = screen.getByRole('button', {

        name: 'Excluir Medicamento Teste'

    });

    await fireEvent.press(botao);

    expect(onExcluir)
        .toHaveBeenCalledTimes(1);

    expect(onExcluir)
        .toHaveBeenCalledWith(1);

    expect(onEditar)
        .not.toHaveBeenCalled();

    });
});