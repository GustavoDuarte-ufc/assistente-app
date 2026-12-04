import * as Network from 'expo-network';

import {
  sincronizarAgenda,
} from '../../src/services/sharedMedicationSync';

import {
  requisicao,
} from '../../src/services/apiService';

import * as repo from '../../src/repositories/sharedSyncRepository';

jest.mock('expo-network', () => ({
  getNetworkStateAsync: jest.fn(),
}));

jest.mock(
  '../../src/services/apiService',
  () => ({
    requisicao: jest.fn(),
  })
);

jest.mock(
  '../../src/repositories/sharedSyncRepository',
  () => ({
    reservar: jest.fn(),
    confirmar: jest.fn(),
    bloquear: jest.fn(),
    aplicarAgenda: jest.fn(),
  })
);

const ctx = {
  usuarioId: 'a'.repeat(24),
  idosoId: 'b'.repeat(24),
  papel: 'administrador',
};

const op = {
  tipo: 'criar',

  client_id:
    '12345678-1234-4234-8234-123456789abc',

  payload: {
    nome: 'Exemplo',
  },
};

beforeEach(() => {
  jest.resetAllMocks();

  Network.getNetworkStateAsync.mockResolvedValue({
    isConnected: true,
    isInternetReachable: true,
  });

  repo.reservar.mockResolvedValue(null);

  requisicao.mockResolvedValue({
    medicamentos: [],
  });
});

test('cuidador apenas consulta', async () => {
  await sincronizarAgenda(
    {
      ...ctx,
      papel: 'cuidador',
    },
    'token'
  );

  expect(
    repo.reservar
  ).not.toHaveBeenCalled();

  expect(
    requisicao
  ).toHaveBeenCalledWith(
    '/medicamentos',
    { token: 'token' }
  );
});

test('envia e confirma cadastro', async () => {
  repo.reservar.mockResolvedValueOnce(op);

  requisicao.mockResolvedValueOnce({
    medicamento: {
      id: 'x',
    },
  });

  const resultado = await sincronizarAgenda(
    ctx,
    'token'
  );

  expect(resultado.enviados).toBe(1);

  expect(
    repo.confirmar
  ).toHaveBeenCalledWith(
    ctx,
    op,
    { id: 'x' }
  );
});

test('falha de rede preserva fila', async () => {
  repo.reservar.mockResolvedValueOnce(op);

  requisicao.mockRejectedValueOnce(
    Error('offline')
  );

  await expect(
    sincronizarAgenda(ctx, 'token')
  ).rejects.toThrow('offline');

  expect(
    repo.confirmar
  ).not.toHaveBeenCalled();

  expect(
    repo.bloquear
  ).not.toHaveBeenCalled();
});

test('conflito bloqueia operação', async () => {
  repo.reservar.mockResolvedValueOnce(op);

  requisicao.mockRejectedValueOnce(
    Object.assign(
      Error('conflito'),
      { status: 409 }
    )
  );

  const resultado = await sincronizarAgenda(
    ctx,
    'token'
  );

  expect(resultado.conflitos).toBe(1);

  expect(
    repo.bloquear
  ).toHaveBeenCalledWith(ctx, op);
});

test(
  'sessão encerrada impede novas requisições',
  async () => {
    await sincronizarAgenda(
      ctx,
      'token',
      () => false
    );

    expect(
      requisicao
    ).not.toHaveBeenCalled();
  }
);

test(
  'sincronizações simultâneas compartilham execução',
  async () => {
    const a = sincronizarAgenda(
      ctx,
      'token'
    );

    const b = sincronizarAgenda(
      ctx,
      'token'
    );

    expect(a).toBe(b);

    await a;

    expect(
      requisicao
    ).toHaveBeenCalledTimes(1);
  }
);

test(
  'offline não reserva nem envia operações',
  async () => {
    Network.getNetworkStateAsync.mockResolvedValue({
      isConnected: false,
      isInternetReachable: false,
    });

    const resultado = await sincronizarAgenda(
      ctx,
      'token'
    );

    expect(resultado).toEqual({
      enviados: 0,
      conflitos: 0,
      recebidos: false,
    });

    expect(
      repo.reservar
    ).not.toHaveBeenCalled();

    expect(
      requisicao
    ).not.toHaveBeenCalled();
  }
);