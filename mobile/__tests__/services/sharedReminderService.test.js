import {
  reconciliarLembretes,
  solicitarPermissaoLembretes,
} from '../../src/services/sharedReminderService';

import * as notifications
  from '../../src/services/notificationService';

import {
  listarCompartilhados,
} from '../../src/repositories/sharedMedicationRepository';

import {
  listarPreferencias,
} from '../../src/repositories/reminderPreferenceRepository';

jest.mock(
  '../../src/services/notificationService',
  () => ({
    possuiPermissao: jest.fn(),
    solicitarPermissao: jest.fn(),
    gerarIdentificador: jest.fn(),
    agendarLembrete: jest.fn(),
    cancelarLembrete: jest.fn(),
    listarLembretes: jest.fn(),
  })
);

jest.mock(
  '../../src/repositories/sharedMedicationRepository',
  () => ({
    listarCompartilhados: jest.fn(),
  })
);

jest.mock(
  '../../src/repositories/reminderPreferenceRepository',
  () => ({
    listarPreferencias: jest.fn(),
  })
);

const ctx = {
  usuarioId: 'usuario123',
  idosoId: 'idoso123',
  papel: 'cuidador',
};

const medicamento = {
  client_id: 'medicamento123',
  nome: 'Medicamento Teste',
  horario: '09:00',
  excluido_em: null,
  estado: 'sincronizado',
};

const medicamentoId =
  'shared-idoso123-medicamento123';

const identificador =
  `medicamento-usuario123-${medicamentoId}`;

function notificacao(horario = '09:00') {
  return {
    identifier: identificador,
    content: {
      data: {
        tipo: 'medicamento',
        usuarioId: ctx.usuarioId,
        medicamentoId,
        horario,
      },
    },
  };
}

beforeEach(() => {
  jest.resetAllMocks();

  notifications.possuiPermissao
    .mockResolvedValue(true);

  notifications.solicitarPermissao
    .mockResolvedValue(true);

  notifications.gerarIdentificador
    .mockImplementation(
      (usuarioId, id) =>
        `medicamento-${usuarioId}-${id}`
    );

  notifications.agendarLembrete
    .mockResolvedValue(identificador);

  notifications.cancelarLembrete
    .mockResolvedValue(undefined);

  notifications.listarLembretes
    .mockResolvedValue([]);

  listarCompartilhados.mockResolvedValue([
    medicamento,
  ]);

  listarPreferencias.mockResolvedValue([
    {
      client_id: medicamento.client_id,
      ativo: 1,
    },
  ]);
});

describe('sharedReminderService', () => {

  test('T01 - Agenda lembrete ativo', async () => {
    const resultado =
      await reconciliarLembretes(ctx);

    expect(
      notifications.agendarLembrete
    ).toHaveBeenCalledWith({
      id: medicamentoId,
      usuario_id: ctx.usuarioId,
      horario: '09:00',
    });

    expect(resultado.agendados).toBe(1);
  });

  test('T02 - Não agenda lembrete inativo',
    async () => {
      listarPreferencias.mockResolvedValue([
        {
          client_id: medicamento.client_id,
          ativo: 0,
        },
      ]);

      await reconciliarLembretes(ctx);

      expect(
        notifications.agendarLembrete
      ).not.toHaveBeenCalled();
    }
  );

  test('T03 - Cancela lembrete desativado',
    async () => {
      listarPreferencias.mockResolvedValue([
        {
            client_id: medicamento.client_id,
            ativo: 0,
        },
        ]);

      notifications.listarLembretes
        .mockResolvedValue([
          notificacao(),
        ]);

      const resultado =
        await reconciliarLembretes(ctx);

      expect(
        notifications.cancelarLembrete
      ).toHaveBeenCalledWith(identificador);

      expect(resultado.cancelados).toBe(1);
    }
  );

  test('T04 - Mantém lembrete com horário igual',
    async () => {
      notifications.listarLembretes
        .mockResolvedValue([
          notificacao(),
        ]);

      const resultado =
        await reconciliarLembretes(ctx);

      expect(
        notifications.agendarLembrete
      ).not.toHaveBeenCalled();

      expect(
        notifications.cancelarLembrete
      ).not.toHaveBeenCalled();

      expect(resultado.mantidos).toBe(1);
    }
  );

  test('T05 - Reagenda após mudança de horário',
    async () => {
      notifications.listarLembretes
        .mockResolvedValue([
          notificacao('08:00'),
        ]);

      const resultado =
        await reconciliarLembretes(ctx);

      expect(
        notifications.cancelarLembrete
      ).toHaveBeenCalledWith(identificador);

      expect(
        notifications.agendarLembrete
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          horario: '09:00',
        })
      );

      expect(resultado.cancelados).toBe(1);
      expect(resultado.agendados).toBe(1);
    }
  );

  test('T06 - Cancela lembrete de medicamento excluído',
    async () => {
      listarCompartilhados.mockResolvedValue([
        {
          ...medicamento,
          excluido_em: '2026-12-02T10:00:00Z',
        },
      ]);

      notifications.listarLembretes
        .mockResolvedValue([
          notificacao(),
        ]);

      await reconciliarLembretes(ctx);

      expect(
        notifications.cancelarLembrete
      ).toHaveBeenCalledWith(identificador);

      expect(
        notifications.agendarLembrete
      ).not.toHaveBeenCalled();
    }
  );

  test('T07 - Preserva notificações de outro usuário',
    async () => {
      const outraNotificacao = notificacao();

      outraNotificacao.identifier = 'outro-lembrete';

      outraNotificacao.content.data.usuarioId =
        'outro-usuario';

      notifications.listarLembretes
        .mockResolvedValue([
          outraNotificacao,
        ]);

      await reconciliarLembretes(ctx);

      expect(
        notifications.cancelarLembrete
      ).not.toHaveBeenCalled();
    }
  );

  test('T08 - Não agenda sem permissão',
    async () => {
      notifications.possuiPermissao
        .mockResolvedValue(false);

      const resultado =
        await reconciliarLembretes(ctx);

      expect(resultado.semPermissao).toBe(true);

      expect(
        notifications.agendarLembrete
      ).not.toHaveBeenCalled();
    }
  );

  test('T09 - Solicita permissão quando necessário',
    async () => {
      notifications.possuiPermissao
        .mockResolvedValue(false);

      const resultado =
        await solicitarPermissaoLembretes();

      expect(
        notifications.solicitarPermissao
      ).toHaveBeenCalledTimes(1);

      expect(resultado).toBe(true);
    }
  );

  test('T10 - Não solicita novamente permissão concedida',
    async () => {
      const resultado =
        await solicitarPermissaoLembretes();

      expect(resultado).toBe(true);

      expect(
        notifications.solicitarPermissao
      ).not.toHaveBeenCalled();
    }
  );

  test('T11 - Não executa com sessão inativa',
    async () => {
      await reconciliarLembretes(
        ctx,
        () => false
      );

      expect(
        listarCompartilhados
      ).not.toHaveBeenCalled();

      expect(
        notifications.agendarLembrete
      ).not.toHaveBeenCalled();
    }
  );

  test('T12 - Cancela lembretes antigos da agenda individual',
    async () => {
      notifications.listarLembretes
        .mockResolvedValue([
          {
            identifier: 'medicamento-usuario123-1',
            content: {
              data: {
                tipo: 'medicamento',
                usuarioId: ctx.usuarioId,
                medicamentoId: 1,
                horario: '08:00',
              },
            },
          },
        ]);

      await reconciliarLembretes(ctx);

      expect(
        notifications.cancelarLembrete
      ).toHaveBeenCalledWith(
        'medicamento-usuario123-1'
      );
    }
  );

  test('T13 - Cancela notificação se sessão encerrar durante agendamento',
    async () => {
      let ativa = true;

      notifications.agendarLembrete
        .mockImplementation(async () => {
          ativa = false;
          return identificador;
        });

      await reconciliarLembretes(
        ctx,
        () => ativa
      );

      expect(
        notifications.cancelarLembrete
      ).toHaveBeenCalledWith(identificador);
    }
  );

  test('T14 - Serializa reconciliações simultâneas',
    async () => {
      let finalizar;

      const primeiraConsulta =
        new Promise(resolve => {
          finalizar = resolve;
        });

      listarCompartilhados
        .mockReturnValueOnce(primeiraConsulta);

      const primeira =
        reconciliarLembretes(ctx);

      const segunda =
        reconciliarLembretes(ctx);

      try {
        await Promise.resolve();
        await Promise.resolve();

        expect(
          listarCompartilhados
        ).toHaveBeenCalledTimes(1);
      } finally {
        finalizar([medicamento]);

        await Promise.all([
          primeira,
          segunda,
        ]);
      }

      expect(
        listarCompartilhados
      ).toHaveBeenCalledTimes(2);
    }
  );

  test(
    'T15 - Ativa lembrete quando não existe preferência individual',
    async () => {
        listarPreferencias.mockResolvedValue([]);

        const resultado =
        await reconciliarLembretes(ctx);

        expect(
        notifications.agendarLembrete
        ).toHaveBeenCalledWith({
        id: medicamentoId,
        usuario_id: ctx.usuarioId,
        horario: '09:00',
        });

        expect(resultado.agendados).toBe(1);
    }
    );

    test(
    'T16 - Preserva lembrete desativado após sincronização',
    async () => {
        listarPreferencias.mockResolvedValue([
        {
            client_id: medicamento.client_id,
            ativo: 0,
        },
        ]);

        await reconciliarLembretes(ctx);
        await reconciliarLembretes(ctx);

        expect(
        notifications.agendarLembrete
        ).not.toHaveBeenCalled();
    }
    );

});