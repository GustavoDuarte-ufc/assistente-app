
import * as medicamentoService
  from '../../src/services/medicamentoService';

import * as Notifications
  from 'expo-notifications';

import { conectarBanco }
  from '../../src/database/database';

jest.mock('../../src/database/database', () => ({

  conectarBanco: jest.fn()

}));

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

let registros;

let notificacoes;

let proximoId;

let bancoMock;

const usuarioId = 'usuario123';

const dados = {

  nome: 'Medicamento Teste',

  dosagem: 'Teste',

  horario: '08:00',

  observacoes: ''

};


function criarBancoSimulado() {

  return {

    runAsync: jest.fn(async (sql, parametros) => {

      const comando = sql
        .replace(/\s+/g, ' ')
        .trim()
        .toUpperCase();

      // INSERÇÃO

      if (comando.startsWith('INSERT INTO MEDICAMENTOS')) {

        const [

          usuario_id,

          nome,

          dosagem,

          horario,

          observacoes

        ] = parametros;

        const registro = {

          id: proximoId++,

          usuario_id,

          nome,

          dosagem,

          horario,

          observacoes,

          notificacao_id: null

        };

        registros.push(registro);

        return {

          lastInsertRowId: registro.id,

          changes: 1

        };

      }

      // ATUALIZAÇÃO DA NOTIFICAÇÃO

      if (comando.startsWith(
        'UPDATE MEDICAMENTOS SET NOTIFICACAO_ID'
      )) {

        const [
          notificacao_id,
          id,
          usuario_id
        ] = parametros;

        const registro = registros.find(item =>

          item.id === id &&

          item.usuario_id === usuario_id

        );

        if (!registro) {

          return { changes: 0 };

        }

        registro.notificacao_id = notificacao_id;

        return { changes: 1 };

      }

      // ATUALIZAÇÃO DO MEDICAMENTO

      if (comando.startsWith('UPDATE MEDICAMENTOS')) {

        const [

          nome,

          dosagem,

          horario,

          observacoes,

          id,

          usuario_id

        ] = parametros;

        const registro = registros.find(item =>

          item.id === id &&

          item.usuario_id === usuario_id

        );

        if (!registro) {

          return { changes: 0 };

        }

        Object.assign(registro, {

          nome,

          dosagem,

          horario,

          observacoes

        });

        return { changes: 1 };

      }

      // EXCLUSÃO

      if (comando.startsWith('DELETE FROM MEDICAMENTOS')) {

        const [id, usuario_id] = parametros;

        const tamanhoAnterior = registros.length;

        registros = registros.filter(item =>

          !(

            item.id === id &&

            item.usuario_id === usuario_id

          )

        );

        return {

          changes:
            tamanhoAnterior - registros.length

        };

      }

      throw new Error(
        `SQL não suportado pelo fake: ${sql}`
      );

    }),

    getAllAsync: jest.fn(async (sql, parametros) => {

      const [usuario_id] = parametros;

      return registros

        .filter(item =>
          item.usuario_id === usuario_id
        )

        .sort((a, b) =>

          a.horario.localeCompare(b.horario) ||

          a.id - b.id

        )

        .map(item => ({ ...item }));

    }),

    getFirstAsync: jest.fn(async (sql, parametros) => {

      const [id, usuario_id] = parametros;

      const registro = registros.find(item =>

        item.id === id &&

        item.usuario_id === usuario_id

      );

      return registro
        ? { ...registro }
        : null;

    })

  };

}


beforeEach(() => {

  jest.resetAllMocks();

  registros = [];

  notificacoes = new Map();

  proximoId = 1;

  bancoMock = criarBancoSimulado();

  conectarBanco.mockResolvedValue(bancoMock);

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
    .mockImplementation(async configuracao => {

      const id = configuracao.identifier;

      if (!id) {

        throw new Error(
          'Identificador obrigatório neste fake'
        );

      }

      notificacoes.set(id, {

        ...configuracao

      });

      return id;

    });

  Notifications.cancelScheduledNotificationAsync
    .mockImplementation(async id => {

      notificacoes.delete(id);

    });

  Notifications.getAllScheduledNotificationsAsync
    .mockImplementation(async () => {

      return Array.from(
        notificacoes.values()
      );

    });

  Notifications.getPresentedNotificationsAsync
    .mockResolvedValue([]);

  Notifications.dismissNotificationAsync
    .mockResolvedValue(undefined);


});


describe('Integração da agenda de medicamentos', () => {

  test('Deve cadastrar, consultar e agendar um medicamento', async () => {

    const resultado =
      await medicamentoService.cadastrar(
        usuarioId,
        dados
      );

    expect(resultado).toEqual({

      id: 1,

      lembreteAgendado: true

    });

    const medicamentos =
      await medicamentoService.listar(
        usuarioId
      );

    expect(medicamentos).toHaveLength(1);

    expect(medicamentos[0])
      .toEqual(expect.objectContaining({

        nome: dados.nome,

        horario: '08:00',

        notificacao_id: 'medicamento-usuario123-1'

      }));

    const lembretes =
      await Notifications
        .getAllScheduledNotificationsAsync();

    expect(lembretes).toHaveLength(1);

    expect(lembretes[0].trigger)
      .toEqual({

        type: 'daily',

        hour: 8,

        minute: 0

      });

  });


    test('Deve atualizar o medicamento e substituir o lembrete', async () => {

    const cadastro =
        await medicamentoService.cadastrar(
        usuarioId,
        dados
        );

    const resultado =
        await medicamentoService.editar(

        usuarioId,

        cadastro.id,

        {

            ...dados,

            horario: '15:30'

        }

        );

    expect(resultado.lembreteAgendado)
        .toBe(true);

    const medicamento =
        await medicamentoService.buscar(
        usuarioId,
        cadastro.id
        );

    expect(medicamento.horario)
        .toBe('15:30');

    expect(notificacoes.size).toBe(1);

    const lembrete =
        notificacoes.get(
        medicamento.notificacao_id
        );

    expect(lembrete.trigger.hour).toBe(15);

    expect(lembrete.trigger.minute).toBe(30);

    expect(
        Notifications.cancelScheduledNotificationAsync
    ).toHaveBeenCalledWith(
        'medicamento-usuario123-1'
    );

    });


    test('Deve excluir o medicamento e seu lembrete', async () => {

    const cadastro =
        await medicamentoService.cadastrar(
        usuarioId,
        dados
        );

    await medicamentoService.excluir(
        usuarioId,
        cadastro.id
    );

    const medicamentos =
        await medicamentoService.listar(
        usuarioId
        );

    expect(medicamentos).toEqual([]);

    expect(registros).toHaveLength(0);

    expect(notificacoes.size).toBe(0);

    });


    test('Não deve permitir acesso aos medicamentos de outra conta', async () => {

    const cadastro =
        await medicamentoService.cadastrar(
        usuarioId,
        dados
        );

    const outroUsuario = 'usuario456';

    const medicamentos =
        await medicamentoService.listar(
        outroUsuario
        );

    expect(medicamentos).toEqual([]);

    await expect(

        medicamentoService.buscar(
        outroUsuario,
        cadastro.id
        )

    ).rejects.toThrow(
        'Medicamento não encontrado.'
    );

    await expect(

        medicamentoService.editar(
        outroUsuario,
        cadastro.id,
        dados
        )

    ).rejects.toThrow(
        'Medicamento não encontrado.'
    );

    await expect(

        medicamentoService.excluir(
        outroUsuario,
        cadastro.id
        )

    ).rejects.toThrow(
        'Medicamento não encontrado.'
    );

    expect(registros).toHaveLength(1);

    expect(notificacoes.size).toBe(1);

    });


    test('Deve restaurar um lembrete que desapareceu', async () => {

    await medicamentoService.cadastrar(
        usuarioId,
        dados
    );

    // Simula a perda das notificações agendadas

    notificacoes.clear();

    expect(notificacoes.size).toBe(0);

    const resultado =
        await medicamentoService
        .sincronizarLembretes(usuarioId);

    expect(resultado).toEqual({

        permitido: true,

        agendados: 1,

        pendentes: 0

    });

    expect(notificacoes.size).toBe(1);

    expect(
        notificacoes.has(
        'medicamento-usuario123-1'
        )
    ).toBe(true);

    });

    test('Não deve duplicar lembretes durante sincronizações repetidas', async () => {

    await medicamentoService.cadastrar(
        usuarioId,
        dados
    );

    await medicamentoService
        .sincronizarLembretes(usuarioId);

    await medicamentoService
        .sincronizarLembretes(usuarioId);

    await medicamentoService
        .sincronizarLembretes(usuarioId);

    expect(notificacoes.size).toBe(1);

    expect(Notifications.scheduleNotificationAsync)
        .toHaveBeenCalledTimes(1);

    });


    test('Deve recuperar um lembrete após falha temporária', async () => {

    Notifications.scheduleNotificationAsync
        .mockRejectedValueOnce(
        new Error('Falha temporária')
        );

    const cadastro =
        await medicamentoService.cadastrar(
        usuarioId,
        dados
        );

    expect(cadastro.lembreteAgendado)
        .toBe(false);

    expect(registros).toHaveLength(1);

    expect(notificacoes.size).toBe(0);

    const resultado =
        await medicamentoService
        .sincronizarLembretes(usuarioId);

    expect(resultado.agendados).toBe(1);

    expect(resultado.pendentes).toBe(0);

    expect(notificacoes.size).toBe(1);

    const medicamento =
        await medicamentoService.buscar(
        usuarioId,
        cadastro.id
        );

    expect(medicamento.notificacao_id)
        .toBe('medicamento-usuario123-1');

    });


    test('Deve restaurar lembretes quando a permissão for concedida', async () => {

    Notifications.getPermissionsAsync
        .mockResolvedValue({

        granted: false,

        canAskAgain: false

        });

    const cadastro =
        await medicamentoService.cadastrar(
        usuarioId,
        dados
        );

    expect(cadastro.lembreteAgendado)
        .toBe(false);

    expect(registros).toHaveLength(1);

    expect(notificacoes.size).toBe(0);

    // Simula a alteração nas configurações do Android

    Notifications.getPermissionsAsync
        .mockResolvedValue({

        granted: true,

        canAskAgain: true

        });

    const resultado =
        await medicamentoService
        .sincronizarLembretes(usuarioId);

    expect(resultado.agendados).toBe(1);

    expect(notificacoes.size).toBe(1);

    });
});

