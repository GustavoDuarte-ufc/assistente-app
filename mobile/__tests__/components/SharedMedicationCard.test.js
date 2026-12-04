import React from 'react';

import {
  render,
  screen,
  fireEvent,
} from '@testing-library/react-native';

import SharedMedicationCard
  from '../../src/components/SharedMedicationCard';

jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: () => null,
}));

const medicamento = {
  client_id: '12345678-1234-4234-8234-123456789abc',
  nome: 'Medicamento A',
  dosagem: '1 comprimido',
  horario: '08:00',
  observacoes: '',
  estado: 'sincronizado',
  lembreteAtivo: false,
};

describe('SharedMedicationCard', () => {
  test('exibe os dados do medicamento', async () => {
    await render(
      <SharedMedicationCard
        medicamento={medicamento}
      />
    );

    expect(
      screen.getByText('Medicamento A')
    ).toBeTruthy();

    expect(
      screen.getByText('08:00')
    ).toBeTruthy();
  });

  test('administrador pode editar e excluir', async () => {
    await render(
      <SharedMedicationCard
        medicamento={medicamento}
        administrador
      />
    );

    expect(screen.getByText('Editar')).toBeTruthy();
    expect(screen.getByText('Excluir')).toBeTruthy();
  });

  test('cuidador não pode editar ou excluir', async () => {
    await render(
      <SharedMedicationCard
        medicamento={medicamento}
        administrador={false}
      />
    );

    expect(screen.queryByText('Editar')).toBeNull();
    expect(screen.queryByText('Excluir')).toBeNull();
  });

  test('aciona edição pelo administrador', async () => {
    const onEditar = jest.fn();

    await render(
      <SharedMedicationCard
        medicamento={medicamento}
        administrador
        onEditar={onEditar}
      />
    );

    await fireEvent.press(
      screen.getByText('Editar')
    );

    expect(onEditar).toHaveBeenCalledWith(
      medicamento
    );
  });

  test('aciona exclusão pelo administrador', async () => {
    const onExcluir = jest.fn();

    await render(
      <SharedMedicationCard
        medicamento={medicamento}
        administrador
        onExcluir={onExcluir}
      />
    );

    await fireEvent.press(
      screen.getByText('Excluir')
    );

    expect(onExcluir).toHaveBeenCalledWith(
      medicamento
    );
  });

  test('cuidador pode alterar seu lembrete', async () => {
    const onLembrete = jest.fn();

    await render(
      <SharedMedicationCard
        medicamento={medicamento}
        onLembrete={onLembrete}
      />
    );

    await fireEvent(
      screen.getByLabelText(
        'Lembrete de Medicamento A'
      ),
      'valueChange',
      true
    );

    expect(onLembrete).toHaveBeenCalledWith(
      medicamento,
      true
    );
  });

  test('administrador visualiza resolução de conflito', async () => {
    await render(
      <SharedMedicationCard
        administrador
        medicamento={{
          ...medicamento,
          estado: 'conflito',
        }}
      />
    );

    expect(
      screen.getByText('Resolver conflito')
    ).toBeTruthy();

    expect(screen.queryByText('Editar')).toBeNull();
    expect(screen.queryByText('Excluir')).toBeNull();
  });

  test('cuidador não pode resolver conflitos', async () => {
    await render(
      <SharedMedicationCard
        administrador={false}
        medicamento={{
          ...medicamento,
          estado: 'conflito',
        }}
      />
    );

    expect(
      screen.queryByText('Resolver conflito')
    ).toBeNull();
  });
});