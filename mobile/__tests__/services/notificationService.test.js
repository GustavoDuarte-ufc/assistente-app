
import * as Notifications from 'expo-notifications';

import * as notificationService
  from '../../src/services/notificationService';

jest.mock('expo-notifications', () => ({

  setNotificationHandler: jest.fn(),

  getPermissionsAsync: jest.fn(),

  requestPermissionsAsync: jest.fn(),

  scheduleNotificationAsync: jest.fn(),

  cancelScheduledNotificationAsync: jest.fn(),

  getAllScheduledNotificationsAsync: jest.fn(),

  getPresentedNotificationsAsync: jest.fn(),

  dismissNotificationAsync: jest.fn(),

  SchedulableTriggerInputTypes: {

    DAILY: 'daily',

    TIME_INTERVAL: 'timeInterval'

  }

}));

const usuarioId = 'usuario123';

const notificacaoId = 'medicamento-usuario123-1';

let medicamento;

beforeEach(() => {

  jest.clearAllMocks();

  medicamento = {

    id: 1,

    usuario_id: usuarioId,

    nome: 'Medicamento Teste',

    dosagem: 'Teste',

    horario: '08:30',

    observacoes: ''

  };

  Notifications.getPermissionsAsync
    .mockResolvedValue({

      granted: true,

      canAskAgain: true

    });

  Notifications.requestPermissionsAsync
    .mockResolvedValue({

      granted: true,

      canAskAgain: true

    });

  Notifications.scheduleNotificationAsync
    .mockResolvedValue(notificacaoId);

  Notifications.cancelScheduledNotificationAsync
    .mockResolvedValue(undefined);

  Notifications.getAllScheduledNotificationsAsync
    .mockResolvedValue([]);

  Notifications.getPresentedNotificationsAsync
    .mockResolvedValue([]);

  Notifications.dismissNotificationAsync
    .mockResolvedValue(undefined);

});


describe('Consulta de permissões', () => {

  test('Deve retornar true quando possui permissão', async () => {

    const resultado =
      await notificationService.possuiPermissao();

    expect(resultado).toBe(true);

  });

  test('Deve retornar false quando não possui permissão', async () => {

    Notifications.getPermissionsAsync
      .mockResolvedValue({

        granted: false,

        canAskAgain: true

      });

    const resultado =
      await notificationService.possuiPermissao();

    expect(resultado).toBe(false);

  });

});


describe('Solicitação de permissões', () => {

  test('Não deve solicitar novamente uma permissão concedida', async () => {

    const resultado =
      await notificationService.solicitarPermissao();

    expect(resultado).toBe(true);

    expect(Notifications.requestPermissionsAsync)
      .not.toHaveBeenCalled();

  });

  test('Deve solicitar permissão quando permitido', async () => {

    Notifications.getPermissionsAsync
      .mockResolvedValue({

        granted: false,

        canAskAgain: true

      });

    const resultado =
      await notificationService.solicitarPermissao();

    expect(resultado).toBe(true);

    expect(Notifications.requestPermissionsAsync)
      .toHaveBeenCalledTimes(1);

  });

  test('Deve retornar false se o usuário negar a solicitação', async () => {

    Notifications.getPermissionsAsync
      .mockResolvedValue({

        granted: false,

        canAskAgain: true

      });

    Notifications.requestPermissionsAsync
      .mockResolvedValue({

        granted: false,

        canAskAgain: true

      });

    const resultado =
      await notificationService.solicitarPermissao();

    expect(resultado).toBe(false);

  });

  test('Não deve solicitar se canAskAgain for false', async () => {

    Notifications.getPermissionsAsync
      .mockResolvedValue({

        granted: false,

        canAskAgain: false

      });

    const resultado =
      await notificationService.solicitarPermissao();

    expect(resultado).toBe(false);

    expect(Notifications.requestPermissionsAsync)
      .not.toHaveBeenCalled();

  });

});


describe('Identificadores de notificações', () => {

  test('Deve gerar o identificador esperado', () => {

    expect(

      notificationService.gerarIdentificador(
        'usuario123',
        1
      )

    ).toBe('medicamento-usuario123-1');

  });

  test('Deve gerar identificadores diferentes para usuários diferentes', () => {

    const id1 =
      notificationService.gerarIdentificador(
        'usuarioA',
        1
      );

    const id2 =
      notificationService.gerarIdentificador(
        'usuarioB',
        1
      );

    expect(id1).not.toBe(id2);

  });

  test('Deve gerar o mesmo identificador para os mesmos parâmetros', () => {

    const id1 =
      notificationService.gerarIdentificador(
        usuarioId,
        1
      );

    const id2 =
      notificationService.gerarIdentificador(
        usuarioId,
        1
      );

    expect(id1).toBe(id2);

  });

});


describe('Agendamento de lembretes', () => {

  test('Deve programar uma notificação diária', async () => {

    const resultado =
      await notificationService.agendarLembrete(
        medicamento
      );

    expect(resultado).toBe(notificacaoId);

    expect(Notifications.scheduleNotificationAsync)
      .toHaveBeenCalledWith({

        identifier: notificacaoId,

        content: {

          title: 'Lembrete de medicamento',

          body: 'Você possui um medicamento programado para este horário.',

          sound: 'default',

          data: {

            tipo: 'medicamento',

            medicamentoId: 1,

            usuarioId: usuarioId,

            horario: '08:30'

          }

        },

        trigger: {

          type: Notifications
            .SchedulableTriggerInputTypes.DAILY,

          hour: 8,

          minute: 30

        }

      });

  });

    test.each([

    ['00:00', 0, 0],

    ['08:30', 8, 30],

    ['12:45', 12, 45],

    ['23:59', 23, 59]

    ])(

    'Deve converter corretamente o horário %s',

    async (horario, hora, minuto) => {

        medicamento.horario = horario;

        await notificationService.agendarLembrete(
        medicamento
        );

        expect(Notifications.scheduleNotificationAsync)
        .toHaveBeenCalledWith(

            expect.objectContaining({

            trigger: {

                type: Notifications
                .SchedulableTriggerInputTypes.DAILY,

                hour: hora,

                minute: minuto

            }

            })

        );

    }

    );


    test('Não deve agendar sem permissão', async () => {

    Notifications.getPermissionsAsync
        .mockResolvedValue({

        granted: false,

        canAskAgain: true

        });

    await expect(

        notificationService.agendarLembrete(
        medicamento
        )

    ).rejects.toThrow(
        'Permissão de notificações não concedida.'
    );

    expect(Notifications.scheduleNotificationAsync)
        .not.toHaveBeenCalled();

    });

    test('Deve propagar uma falha do Expo Notifications', async () => {

    Notifications.scheduleNotificationAsync
        .mockRejectedValue(
        new Error('Falha no agendamento nativo')
        );

    await expect(

        notificationService.agendarLembrete(
        medicamento
        )

    ).rejects.toThrow(
        'Falha no agendamento nativo'
    );

    });


    test('Não deve expor o nome ou a dosagem na mensagem', async () => {

    medicamento.nome = 'Medicamento Confidencial';

    medicamento.dosagem = 'Dosagem Confidencial';

    await notificationService.agendarLembrete(
        medicamento
    );

    const [configuracao] =
        Notifications.scheduleNotificationAsync
        .mock.calls[0];

    const mensagem =

        configuracao.content.title +

        configuracao.content.body;

    expect(mensagem)
        .not.toContain(medicamento.nome);

    expect(mensagem)
        .not.toContain(medicamento.dosagem);

    });
});


describe('Cancelamento de lembretes', () => {

  test('Deve cancelar pelo identificador', async () => {

    await notificationService.cancelarLembrete(
      notificacaoId
    );

    expect(
      Notifications.cancelScheduledNotificationAsync
    ).toHaveBeenCalledWith(notificacaoId);

  });

  test.each([

    null,

    undefined,

    ''

  ])('Não deve cancelar um identificador ausente: %p', async id => {

    await notificationService.cancelarLembrete(id);

    expect(
      Notifications.cancelScheduledNotificationAsync
    ).not.toHaveBeenCalled();

  });

  test('Deve propagar uma falha de cancelamento', async () => {

    Notifications.cancelScheduledNotificationAsync
      .mockRejectedValue(
        new Error('Falha no cancelamento')
      );

    await expect(

      notificationService.cancelarLembrete(
        notificacaoId
      )

    ).rejects.toThrow('Falha no cancelamento');

  });

});


describe('Listagem de lembretes', () => {

  test('Deve retornar somente notificações de medicamentos', async () => {

    const notificacaoMedicamento = {

      identifier: notificacaoId,

      content: {

        data: {

          tipo: 'medicamento',

          usuarioId: usuarioId,

          medicamentoId: 1

        }

      }

    };

    const notificacaoGeral = {

      identifier: 'notificacao-geral',

      content: {

        data: {

          tipo: 'aviso'

        }

      }

    };

    Notifications.getAllScheduledNotificationsAsync
      .mockResolvedValue([

        notificacaoMedicamento,

        notificacaoGeral

      ]);

    const resultado =
      await notificationService.listarLembretes();

    expect(resultado).toEqual([
      notificacaoMedicamento
    ]);

  });

  test('Deve retornar uma lista vazia', async () => {

    const resultado =
      await notificationService.listarLembretes();

    expect(resultado).toEqual([]);

  });

});


describe('Cancelamento por usuário', () => {

  test('Deve cancelar somente os lembretes do usuário informado', async () => {

    Notifications.getAllScheduledNotificationsAsync
      .mockResolvedValue([

        {

          identifier: 'medicamento-usuario123-1',

          content: {

            data: {

              tipo: 'medicamento',

              usuarioId: 'usuario123'

            }

          }

        },

        {

          identifier: 'medicamento-outroUsuario-2',

          content: {

            data: {

              tipo: 'medicamento',

              usuarioId: 'outroUsuario'

            }

          }

        }

      ]);

    await notificationService
      .cancelarLembretesUsuario(usuarioId);

    expect(
      Notifications.cancelScheduledNotificationAsync
    ).toHaveBeenCalledTimes(1);

    expect(
      Notifications.cancelScheduledNotificationAsync
    ).toHaveBeenCalledWith(
      'medicamento-usuario123-1'
    );

    expect(
      Notifications.cancelScheduledNotificationAsync
    ).not.toHaveBeenCalledWith(
      'medicamento-outroUsuario-2'
    );

  });


    test('Deve remover notificações apresentadas do usuário', async () => {

    Notifications.getPresentedNotificationsAsync
        .mockResolvedValue([

        {

            request: {

            identifier: 'notificacao-apresentada-1',

            content: {

                data: {

                tipo: 'medicamento',

                usuarioId: usuarioId

                }

            }

            }

        },

        {

            request: {

            identifier: 'notificacao-apresentada-2',

            content: {

                data: {

                tipo: 'medicamento',

                usuarioId: 'outroUsuario'

                }

            }

            }

        }

        ]);

    await notificationService
        .cancelarLembretesUsuario(usuarioId);

    expect(Notifications.dismissNotificationAsync)
        .toHaveBeenCalledTimes(1);

    expect(Notifications.dismissNotificationAsync)
        .toHaveBeenCalledWith(
        'notificacao-apresentada-1'
        );

    });

});


describe('Notificação temporária', () => {

  test('Deve programar uma notificação para dez segundos', async () => {

    const resultado =
      await notificationService.testarNotificacao();

    expect(resultado).toBe(notificacaoId);

    expect(Notifications.scheduleNotificationAsync)
      .toHaveBeenCalledWith(

        expect.objectContaining({

          trigger: {

            type: Notifications
              .SchedulableTriggerInputTypes.TIME_INTERVAL,

            seconds: 10

          }

        })

      );

  });

  test('Não deve programar teste sem permissão', async () => {

    Notifications.getPermissionsAsync
      .mockResolvedValue({

        granted: false,

        canAskAgain: false

      });

    await expect(

      notificationService.testarNotificacao()

    ).rejects.toThrow(
      'Permissão de notificações não concedida.'
    );

    expect(Notifications.scheduleNotificationAsync)
      .not.toHaveBeenCalled();

  });

});