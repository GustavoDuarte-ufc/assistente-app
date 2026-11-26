
import * as medicamentoService
  from '../../src/services/medicamentoService';

import * as repository
  from '../../src/repositories/medicamentoRepository';

import * as notificationService
  from '../../src/services/notificationService';


// MOCK DO REPOSITÓRIO

jest.mock(
  '../../src/repositories/medicamentoRepository',
  () => ({
    inserirMedicamento: jest.fn(),
    listarMedicamentos: jest.fn(),
    buscarMedicamento: jest.fn(),
    atualizarMedicamento: jest.fn(),
    excluirMedicamento: jest.fn(),
    atualizarNotificacao: jest.fn()
  })
);


// MOCK DO SERVIÇO DE NOTIFICAÇÕES

jest.mock(
  '../../src/services/notificationService',
  () => ({
    configurarNotificacoes: jest.fn(),
    possuiPermissao: jest.fn(),
    solicitarPermissao: jest.fn(),
    gerarIdentificador: jest.fn(),
    agendarLembrete: jest.fn(),
    cancelarLembrete: jest.fn(),
    listarLembretes: jest.fn()
  })
);

// DADOS FICTÍCIOS

const usuarioId = 'usuario123';

const medicamentoId = 1;

const notificacaoId = 'medicamento-usuario123-1';

let dados;

let medicamento;


// CONFIGURAÇÃO ANTES DE CADA TESTE

beforeEach(() => {

  jest.resetAllMocks();

  dados = {

    nome: 'Medicamento Teste',

    dosagem: 'Teste',

    horario: '08:00',

    observacoes: ''

  };


  medicamento = {

    id: medicamentoId,

    usuario_id: usuarioId,

    ...dados,

    notificacao_id: notificacaoId

  };


  // Comportamento padrão do repositório

  repository.inserirMedicamento
    .mockResolvedValue(medicamentoId);

  repository.buscarMedicamento
    .mockResolvedValue(medicamento);

  repository.listarMedicamentos
    .mockResolvedValue([medicamento]);

  repository.atualizarMedicamento
    .mockResolvedValue(1);

  repository.excluirMedicamento
    .mockResolvedValue(1);

  repository.atualizarNotificacao
    .mockResolvedValue(1);


  // Comportamento padrão das notificações

  notificationService.possuiPermissao
    .mockResolvedValue(true);

  notificationService.solicitarPermissao
    .mockResolvedValue(true);

  notificationService.gerarIdentificador
    .mockImplementation((usuario, id) =>
      `medicamento-${usuario}-${id}`
    );

  notificationService.agendarLembrete
    .mockResolvedValue(notificacaoId);

  notificationService.cancelarLembrete
    .mockResolvedValue(undefined);

  notificationService.listarLembretes
    .mockResolvedValue([]);

});

function criarNotificacaoSimulada(
  horario = '08:00',
  usuario = usuarioId,
  id = medicamentoId
) {

  return {

    identifier: `medicamento-${usuario}-${id}`,

    content: {

      data: {

        tipo: 'medicamento',

        usuarioId: usuario,

        medicamentoId: id,

        horario

      }

    }

  };

}

describe('Cadastro de medicamentos', () => {

  test('Deve cadastrar e programar um lembrete', async () => {

    // Act

    const resultado =
      await medicamentoService.cadastrar(
        usuarioId,
        dados
      );


    // Assert

    expect(resultado).toEqual({

      id: medicamentoId,

      lembreteAgendado: true

    });


    expect(repository.inserirMedicamento)
      .toHaveBeenCalledWith(usuarioId, dados);


    expect(notificationService.solicitarPermissao)
      .toHaveBeenCalledTimes(1);


    expect(repository.buscarMedicamento)
      .toHaveBeenCalledWith(
        usuarioId,
        medicamentoId
      );


    expect(notificationService.agendarLembrete)
      .toHaveBeenCalledWith(medicamento);


    expect(repository.atualizarNotificacao)
      .toHaveBeenCalledWith(
        usuarioId,
        medicamentoId,
        notificacaoId
      );

  });


    test('Deve salvar o medicamento sem permissão', async () => {

    // Arrange

    notificationService.solicitarPermissao
        .mockResolvedValue(false);


    // Act

    const resultado =
        await medicamentoService.cadastrar(
        usuarioId,
        dados
        );


    // Assert

    expect(resultado).toEqual({

        id: medicamentoId,

        lembreteAgendado: false

    });


    expect(repository.inserirMedicamento)
        .toHaveBeenCalledTimes(1);


    expect(notificationService.agendarLembrete)
        .not.toHaveBeenCalled();


    expect(repository.atualizarNotificacao)
        .not.toHaveBeenCalled();

    });


    test('Deve preservar o medicamento se o agendamento falhar', async () => {

    notificationService.agendarLembrete
        .mockRejectedValue(
        new Error('Falha ao programar notificação')
        );


    const resultado =
        await medicamentoService.cadastrar(
        usuarioId,
        dados
        );


    expect(resultado).toEqual({

        id: medicamentoId,

        lembreteAgendado: false

    });


    expect(repository.inserirMedicamento)
        .toHaveBeenCalledTimes(1);


    expect(repository.atualizarNotificacao)
        .not.toHaveBeenCalled();


    expect(repository.excluirMedicamento)
        .not.toHaveBeenCalled();

    });


    test('Deve interromper o cadastro se o banco falhar', async () => {

    repository.inserirMedicamento
        .mockRejectedValue(
        new Error('Falha no SQLite')
        );


    await expect(

        medicamentoService.cadastrar(
        usuarioId,
        dados
        )

    ).rejects.toThrow('Falha no SQLite');


    expect(notificationService.solicitarPermissao)
        .not.toHaveBeenCalled();


    expect(notificationService.agendarLembrete)
        .not.toHaveBeenCalled();

    });


    test('Deve rejeitar dados inválidos antes de acessar o banco', async () => {

    dados.horario = '25:00';


    await expect(

        medicamentoService.cadastrar(
        usuarioId,
        dados
        )

    ).rejects.toThrow();


    expect(repository.inserirMedicamento)
        .not.toHaveBeenCalled();


    expect(notificationService.agendarLembrete)
        .not.toHaveBeenCalled();

    });


    test('Deve cancelar o lembrete se não conseguir salvar seu ID', async () => {

    repository.atualizarNotificacao
        .mockRejectedValue(
        new Error('Falha ao salvar identificador')
        );


    const resultado =
        await medicamentoService.cadastrar(
        usuarioId,
        dados
        );


    expect(resultado).toEqual({

        id: medicamentoId,

        lembreteAgendado: false

    });


    expect(notificationService.agendarLembrete)
        .toHaveBeenCalledTimes(1);


    expect(notificationService.cancelarLembrete)
        .toHaveBeenCalledWith(notificacaoId);


    expect(repository.excluirMedicamento)
        .not.toHaveBeenCalled();

    });


    test('Deve registrar uma falha de agendamento', async () => {

    const consoleSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});


    try {

        notificationService.agendarLembrete
        .mockRejectedValue(
            new Error('Falha simulada')
        );


        await medicamentoService.cadastrar(
        usuarioId,
        dados
        );


        expect(consoleSpy)
        .toHaveBeenCalledWith(

            'Falha ao programar lembrete:',

            'Falha simulada'

        );

    } finally {

        consoleSpy.mockRestore();

    }

    });

});


describe('Consulta de medicamentos', () => {

  test('Deve listar os medicamentos do usuário', async () => {

    const resultado =
      await medicamentoService.listar(usuarioId);


    expect(resultado)
      .toEqual([medicamento]);


    expect(repository.listarMedicamentos)
      .toHaveBeenCalledWith(usuarioId);

  });


  test('Deve retornar uma lista vazia', async () => {

    repository.listarMedicamentos
      .mockResolvedValue([]);


    const resultado =
      await medicamentoService.listar(usuarioId);


    expect(resultado).toEqual([]);

  });


  test('Deve rejeitar um usuário inválido', async () => {

    await expect(

      medicamentoService.listar('')

    ).rejects.toThrow();


    expect(repository.listarMedicamentos)
      .not.toHaveBeenCalled();

  });


  test('Deve propagar uma falha de consulta', async () => {

    repository.listarMedicamentos
      .mockRejectedValue(
        new Error('Falha na consulta')
      );


    await expect(

      medicamentoService.listar(usuarioId)

    ).rejects.toThrow('Falha na consulta');

  });

});


describe('Busca de medicamento por ID', () => {

  test('Deve retornar o medicamento encontrado', async () => {

    const resultado =
      await medicamentoService.buscar(
        usuarioId,
        medicamentoId
      );


    expect(resultado)
      .toEqual(medicamento);


    expect(repository.buscarMedicamento)
      .toHaveBeenCalledWith(
        usuarioId,
        medicamentoId
      );

  });


  test('Deve rejeitar um medicamento inexistente', async () => {

    repository.buscarMedicamento
      .mockResolvedValue(null);


    await expect(

      medicamentoService.buscar(
        usuarioId,
        medicamentoId
      )

    ).rejects.toThrow('Medicamento não encontrado.');

  });


  test('Deve rejeitar um ID inválido', async () => {

    await expect(

      medicamentoService.buscar(usuarioId, -1)

    ).rejects.toThrow();


    expect(repository.buscarMedicamento)
      .not.toHaveBeenCalled();

  });

});


describe('Edição de medicamentos', () => {

  test('Deve editar e reagendar o lembrete', async () => {

    // Arrange

    const novosDados = {

      ...dados,

      horario: '10:00'

    };


    const medicamentoAtualizado = {

      ...medicamento,

      ...novosDados,

      notificacao_id: null

    };


    repository.buscarMedicamento

      .mockResolvedValueOnce(medicamento)

      .mockResolvedValueOnce(
        medicamentoAtualizado
      );


    // Act

    const resultado =
      await medicamentoService.editar(
        usuarioId,
        medicamentoId,
        novosDados
      );


    // Assert

    expect(resultado).toEqual({

      id: medicamentoId,

      lembreteAgendado: true

    });


    expect(notificationService.cancelarLembrete)
      .toHaveBeenCalledWith(notificacaoId);


    expect(repository.atualizarNotificacao)
      .toHaveBeenNthCalledWith(
        1,
        usuarioId,
        medicamentoId,
        null
      );


    expect(repository.atualizarMedicamento)
      .toHaveBeenCalledWith(
        usuarioId,
        medicamentoId,
        novosDados
      );


    expect(notificationService.agendarLembrete)
      .toHaveBeenCalledWith(
        medicamentoAtualizado
      );


    expect(repository.atualizarNotificacao)
      .toHaveBeenNthCalledWith(
        2,
        usuarioId,
        medicamentoId,
        notificacaoId
      );

  });


    test('Deve impedir a edição de medicamento inexistente', async () => {

    repository.buscarMedicamento
        .mockResolvedValue(null);


    await expect(

        medicamentoService.editar(
        usuarioId,
        medicamentoId,
        dados
        )

    ).rejects.toThrow('Medicamento não encontrado.');


    expect(repository.atualizarMedicamento)
        .not.toHaveBeenCalled();


    expect(notificationService.cancelarLembrete)
        .not.toHaveBeenCalled();

    });


    test('Deve interromper a edição se o cancelamento falhar', async () => {

    notificationService.cancelarLembrete
        .mockRejectedValue(
        new Error('Falha no cancelamento')
        );


    await expect(

        medicamentoService.editar(
        usuarioId,
        medicamentoId,
        dados
        )

    ).rejects.toThrow('Falha no cancelamento');


    expect(repository.atualizarMedicamento)
        .not.toHaveBeenCalled();


    expect(notificationService.agendarLembrete)
        .not.toHaveBeenCalled();

    });


    test('Deve atualizar o medicamento mesmo sem permissão', async () => {

    notificationService.solicitarPermissao
        .mockResolvedValue(false);


    const novosDados = {

        ...dados,

        horario: '15:00'

    };


    const resultado =
        await medicamentoService.editar(
        usuarioId,
        medicamentoId,
        novosDados
        );


    expect(resultado).toEqual({

        id: medicamentoId,

        lembreteAgendado: false

    });


    expect(repository.atualizarMedicamento)
        .toHaveBeenCalledWith(
        usuarioId,
        medicamentoId,
        novosDados
        );


    expect(notificationService.agendarLembrete)
        .not.toHaveBeenCalled();

    });

});


describe('Exclusão de medicamentos', () => {

  test('Deve cancelar o lembrete e excluir o medicamento', async () => {

    await medicamentoService.excluir(
      usuarioId,
      medicamentoId
    );


    expect(notificationService.cancelarLembrete)
      .toHaveBeenCalledWith(notificacaoId);


    expect(repository.atualizarNotificacao)
      .toHaveBeenCalledWith(
        usuarioId,
        medicamentoId,
        null
      );


    expect(repository.excluirMedicamento)
      .toHaveBeenCalledWith(
        usuarioId,
        medicamentoId
      );

  });


  test('Deve rejeitar medicamento inexistente', async () => {

    repository.buscarMedicamento
      .mockResolvedValue(null);


    await expect(

      medicamentoService.excluir(
        usuarioId,
        medicamentoId
      )

    ).rejects.toThrow('Medicamento não encontrado.');


    expect(repository.excluirMedicamento)
      .not.toHaveBeenCalled();

  });


  test('Deve impedir a exclusão se o cancelamento falhar', async () => {

    notificationService.cancelarLembrete
      .mockRejectedValue(
        new Error('Falha ao cancelar lembrete')
      );


    await expect(

      medicamentoService.excluir(
        usuarioId,
        medicamentoId
      )

    ).rejects.toThrow('Falha ao cancelar lembrete');


    expect(repository.excluirMedicamento)
      .not.toHaveBeenCalled();

  });


  test('Deve utilizar o identificador determinístico quando necessário', async () => {

    repository.buscarMedicamento
      .mockResolvedValue({

        ...medicamento,

        notificacao_id: null

      });


    await medicamentoService.excluir(
      usuarioId,
      medicamentoId
    );


    expect(notificationService.gerarIdentificador)
      .toHaveBeenCalledWith(
        usuarioId,
        medicamentoId
      );


    expect(notificationService.cancelarLembrete)
      .toHaveBeenCalledWith(notificacaoId);

  });


    test('Deve cancelar o lembrete antes de excluir o registro', async () => {

    await medicamentoService.excluir(
        usuarioId,
        medicamentoId
    );


    const ordemCancelamento =
        notificationService.cancelarLembrete
        .mock.invocationCallOrder[0];


    const ordemExclusao =
        repository.excluirMedicamento
        .mock.invocationCallOrder[0];


    expect(ordemCancelamento)
        .toBeLessThan(ordemExclusao);

    });

});


describe('Sincronização de lembretes', () => {

  test('Deve restaurar um lembrete ausente', async () => {

    notificationService.listarLembretes
      .mockResolvedValue([]);


    const resultado =
      await medicamentoService.sincronizarLembretes(
        usuarioId
      );


    expect(resultado).toEqual({

      permitido: true,

      agendados: 1,

      pendentes: 0

    });


    expect(notificationService.agendarLembrete)
      .toHaveBeenCalledTimes(1);

  });


  test('Deve preservar um lembrete válido', async () => {

    notificationService.listarLembretes
      .mockResolvedValue([

        criarNotificacaoSimulada()

      ]);


    const resultado =
      await medicamentoService.sincronizarLembretes(
        usuarioId
      );


    expect(resultado.agendados).toBe(1);

    expect(resultado.pendentes).toBe(0);


    expect(notificationService.agendarLembrete)
      .not.toHaveBeenCalled();


    expect(notificationService.cancelarLembrete)
      .not.toHaveBeenCalled();

  });


  test('Deve corrigir um lembrete com horário incorreto', async () => {

    notificationService.listarLembretes
      .mockResolvedValue([

        criarNotificacaoSimulada('10:00')

      ]);


    const resultado =
      await medicamentoService.sincronizarLembretes(
        usuarioId
      );


    expect(notificationService.cancelarLembrete)
      .toHaveBeenCalledWith(notificacaoId);


    expect(notificationService.agendarLembrete)
      .toHaveBeenCalledWith(medicamento);


    expect(resultado.agendados).toBe(1);

  });


  test('Deve cancelar lembretes sem medicamento correspondente', async () => {

    repository.listarMedicamentos
      .mockResolvedValue([]);


    notificationService.listarLembretes
      .mockResolvedValue([

        criarNotificacaoSimulada()

      ]);


    const resultado =
      await medicamentoService.sincronizarLembretes(
        usuarioId
      );


    expect(notificationService.cancelarLembrete)
      .toHaveBeenCalledWith(notificacaoId);


    expect(resultado.agendados).toBe(0);

    expect(resultado.pendentes).toBe(0);

  });


  test('Deve manter lembretes pendentes sem permissão', async () => {

    notificationService.possuiPermissao
      .mockResolvedValue(false);


    const resultado =
      await medicamentoService.sincronizarLembretes(
        usuarioId
      );


    expect(resultado).toEqual({

      permitido: false,

      agendados: 0,

      pendentes: 1

    });


    expect(notificationService.agendarLembrete)
      .not.toHaveBeenCalled();


    expect(repository.atualizarNotificacao)
      .toHaveBeenCalledWith(
        usuarioId,
        medicamentoId,
        null
      );

  });


  test('Deve cancelar lembretes de outra conta', async () => {

    notificationService.listarLembretes
      .mockResolvedValue([

        criarNotificacaoSimulada(
          '08:00',
          'outroUsuario',
          2
        )

      ]);


    await medicamentoService.sincronizarLembretes(
      usuarioId
    );


    expect(notificationService.cancelarLembrete)
      .toHaveBeenCalledWith(
        'medicamento-outroUsuario-2'
      );


    expect(notificationService.agendarLembrete)
      .toHaveBeenCalledWith(medicamento);

  });


  test('Deve registrar lembrete pendente se o agendamento falhar', async () => {

    notificationService.agendarLembrete
      .mockRejectedValue(
        new Error('Falha no agendamento')
      );


    const resultado =
      await medicamentoService.sincronizarLembretes(
        usuarioId
      );


    expect(resultado).toEqual({

      permitido: true,

      agendados: 0,

      pendentes: 1

    });

  });

});
