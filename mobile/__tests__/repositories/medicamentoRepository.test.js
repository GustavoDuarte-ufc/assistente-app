
import * as repository
  from '../../src/repositories/medicamentoRepository';

import { conectarBanco }
  from '../../src/database/database';


jest.mock('../../src/database/database', () => ({

  conectarBanco: jest.fn()

}));


const bancoMock = {

  runAsync: jest.fn(),

  getAllAsync: jest.fn(),

  getFirstAsync: jest.fn()

};


const usuarioId = 'usuario123';

const medicamentoId = 1;

const notificacaoId = 'medicamento-usuario123-1';

let dados;

let medicamento;


beforeEach(() => {

  jest.resetAllMocks();

  conectarBanco.mockResolvedValue(bancoMock);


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


  bancoMock.runAsync.mockResolvedValue({

    lastInsertRowId: medicamentoId,

    changes: 1

  });


  bancoMock.getAllAsync
    .mockResolvedValue([medicamento]);


  bancoMock.getFirstAsync
    .mockResolvedValue(medicamento);

});


describe('Inserção de medicamentos', () => {

  test('Deve inserir um medicamento e retornar seu ID', async () => {

    const resultado =
      await repository.inserirMedicamento(
        usuarioId,
        dados
      );


    expect(resultado).toBe(medicamentoId);


    expect(conectarBanco)
      .toHaveBeenCalledTimes(1);


    expect(bancoMock.runAsync)
      .toHaveBeenCalledWith(

        expect.stringContaining('INSERT INTO medicamentos'),

        [
          usuarioId,
          dados.nome,
          dados.dosagem,
          dados.horario,
          dados.observacoes
        ]

      );

  });


    test('Deve enviar o nome como parâmetro separado do SQL', async () => {

    dados.nome = "Medicamento d'água";


    await repository.inserirMedicamento(
        usuarioId,
        dados
    );


    const [sql, parametros] =
        bancoMock.runAsync.mock.calls[0];


    expect(sql).not.toContain(dados.nome);

    expect(parametros).toContain(dados.nome);

    expect(sql.match(/\?/g)).toHaveLength(5);

    });


    test('Deve propagar uma falha de inserção', async () => {

    bancoMock.runAsync.mockRejectedValue(
        new Error('Falha na inserção')
    );


    await expect(

        repository.inserirMedicamento(
        usuarioId,
        dados
        )

    ).rejects.toThrow('Falha na inserção');

    });


    test('Não deve executar SQL se a conexão falhar', async () => {

    conectarBanco.mockRejectedValue(
        new Error('Banco indisponível')
    );


    await expect(

        repository.inserirMedicamento(
        usuarioId,
        dados
        )

    ).rejects.toThrow('Banco indisponível');


    expect(bancoMock.runAsync)
        .not.toHaveBeenCalled();

    });

});


describe('Listagem de medicamentos', () => {

  test('Deve listar apenas os medicamentos do usuário', async () => {

    const resultado =
      await repository.listarMedicamentos(
        usuarioId
      );


    expect(resultado)
      .toEqual([medicamento]);


    expect(bancoMock.getAllAsync)
      .toHaveBeenCalledWith(

        expect.stringMatching(
          /WHERE\s+usuario_id\s*=\s*\?/i
        ),

        [usuarioId]

      );

  });


  test('Deve ordenar os medicamentos pelo horário', async () => {

    await repository.listarMedicamentos(
      usuarioId
    );


    const [sql] =
      bancoMock.getAllAsync.mock.calls[0];


    expect(sql).toMatch(
      /ORDER BY\s+horario\s+ASC/i
    );

  });


  test('Deve retornar uma lista vazia', async () => {

    bancoMock.getAllAsync
      .mockResolvedValue([]);


    const resultado =
      await repository.listarMedicamentos(
        usuarioId
      );


    expect(resultado).toEqual([]);

  });


  test('Deve propagar uma falha na consulta', async () => {

    bancoMock.getAllAsync.mockRejectedValue(
      new Error('Falha na consulta')
    );


    await expect(

      repository.listarMedicamentos(
        usuarioId
      )

    ).rejects.toThrow('Falha na consulta');

  });

});


describe('Busca de medicamentos', () => {

  test('Deve buscar pelo ID e pelo usuário', async () => {

    const resultado =
      await repository.buscarMedicamento(
        usuarioId,
        medicamentoId
      );


    expect(resultado).toEqual(medicamento);


    expect(bancoMock.getFirstAsync)
      .toHaveBeenCalledWith(

        expect.stringMatching(
          /WHERE\s+id\s*=\s*\?\s+AND\s+usuario_id\s*=\s*\?/i
        ),

        [medicamentoId, usuarioId]

      );

  });


  test('Deve retornar null se não encontrar o medicamento', async () => {

    bancoMock.getFirstAsync
      .mockResolvedValue(null);


    const resultado =
      await repository.buscarMedicamento(
        usuarioId,
        medicamentoId
      );


    expect(resultado).toBeNull();

  });

});


describe('Atualização de medicamentos', () => {

  test('Deve atualizar os dados do medicamento', async () => {

    dados.horario = '10:00';


    const resultado =
      await repository.atualizarMedicamento(
        usuarioId,
        medicamentoId,
        dados
      );


    expect(resultado).toBe(1);


    expect(bancoMock.runAsync)
      .toHaveBeenCalledWith(

        expect.stringContaining(
          'UPDATE medicamentos'
        ),

        [
          dados.nome,
          dados.dosagem,
          dados.horario,
          dados.observacoes,
          medicamentoId,
          usuarioId
        ]

      );


    const [sql] =
      bancoMock.runAsync.mock.calls[0];


    expect(sql).toMatch(
      /WHERE\s+id\s*=\s*\?\s+AND\s+usuario_id\s*=\s*\?/i
    );

  });


  test('Deve retornar zero quando nenhum registro for atualizado', async () => {

    bancoMock.runAsync.mockResolvedValue({
      changes: 0
    });


    const resultado =
      await repository.atualizarMedicamento(
        usuarioId,
        medicamentoId,
        dados
      );


    expect(resultado).toBe(0);

  });

});


describe('Exclusão de medicamentos', () => {

  test('Deve excluir pelo ID e pelo usuário', async () => {

    const resultado =
      await repository.excluirMedicamento(
        usuarioId,
        medicamentoId
      );


    expect(resultado).toBe(1);


    expect(bancoMock.runAsync)
      .toHaveBeenCalledWith(

        expect.stringMatching(
          /DELETE FROM medicamentos\s+WHERE\s+id\s*=\s*\?\s+AND\s+usuario_id\s*=\s*\?/i
        ),

        [medicamentoId, usuarioId]

      );

  });


  test('Deve retornar zero se não excluir registros', async () => {

    bancoMock.runAsync.mockResolvedValue({
      changes: 0
    });


    const resultado =
      await repository.excluirMedicamento(
        usuarioId,
        medicamentoId
      );


    expect(resultado).toBe(0);

  });


  test('Deve propagar uma falha na exclusão', async () => {

    bancoMock.runAsync.mockRejectedValue(
      new Error('Falha na exclusão')
    );


    await expect(

      repository.excluirMedicamento(
        usuarioId,
        medicamentoId
      )

    ).rejects.toThrow('Falha na exclusão');

  });

});


describe('Atualização de notificações', () => {

  test('Deve salvar o identificador da notificação', async () => {

    const resultado =
      await repository.atualizarNotificacao(
        usuarioId,
        medicamentoId,
        notificacaoId
      );


    expect(resultado).toBe(1);


    expect(bancoMock.runAsync)
      .toHaveBeenCalledWith(

        expect.stringMatching(
          /UPDATE medicamentos\s+SET\s+notificacao_id\s*=\s*\?/i
        ),

        [
          notificacaoId,
          medicamentoId,
          usuarioId
        ]

      );


    const [sql] =
      bancoMock.runAsync.mock.calls[0];


    expect(sql).toMatch(
      /WHERE\s+id\s*=\s*\?\s+AND\s+usuario_id\s*=\s*\?/i
    );

  });


  test('Deve permitir remover o identificador', async () => {

    await repository.atualizarNotificacao(
      usuarioId,
      medicamentoId,
      null
    );


    expect(bancoMock.runAsync)
      .toHaveBeenCalledWith(

        expect.any(String),

        [
          null,
          medicamentoId,
          usuarioId
        ]

      );

  });

});
