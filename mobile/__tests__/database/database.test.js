
jest.mock('expo-sqlite', () => ({

  openDatabaseAsync: jest.fn()

}));


let SQLite;

let database;

let bancoMock;


beforeEach(() => {

  jest.resetModules();

  SQLite = require('expo-sqlite');

  database = require('../../src/database/database');


  bancoMock = {

    execAsync: jest.fn()
      .mockResolvedValue(undefined),

    getAllAsync: jest.fn()
      .mockResolvedValue([
        { name: 'id' },
        { name: 'usuario_id' },
        { name: 'notificacao_id' }
      ])

  };


  SQLite.openDatabaseAsync
    .mockResolvedValue(bancoMock);

});


describe('Conexão com SQLite', () => {

  test('Deve abrir o banco agenda.db', async () => {

    const resultado =
      await database.conectarBanco();


    expect(SQLite.openDatabaseAsync)
      .toHaveBeenCalledWith('agenda.db');


    expect(resultado).toBe(bancoMock);

  });


  test('Deve reutilizar a mesma conexão', async () => {

    const conexao1 =
      await database.conectarBanco();

    const conexao2 =
      await database.conectarBanco();


    expect(conexao1).toBe(conexao2);


    expect(SQLite.openDatabaseAsync)
      .toHaveBeenCalledTimes(1);

  });


  test('Deve reutilizar a conexão em chamadas simultâneas', async () => {

    const [conexao1, conexao2, conexao3] =
      await Promise.all([

        database.conectarBanco(),

        database.conectarBanco(),

        database.conectarBanco()

      ]);


    expect(conexao1).toBe(conexao2);

    expect(conexao2).toBe(conexao3);


    expect(SQLite.openDatabaseAsync)
      .toHaveBeenCalledTimes(1);

  });


  test('Deve permitir uma nova tentativa após falha', async () => {

    SQLite.openDatabaseAsync

      .mockRejectedValueOnce(
        new Error('Falha na conexão')
      )

      .mockResolvedValueOnce(bancoMock);


    await expect(
      database.conectarBanco()
    ).rejects.toThrow('Falha na conexão');


    await expect(
      database.conectarBanco()
    ).resolves.toBe(bancoMock);


    expect(SQLite.openDatabaseAsync)
      .toHaveBeenCalledTimes(2);

  });

});


describe('Inicialização do banco', () => {

  test('Deve criar a tabela de medicamentos', async () => {

    await database.inicializarBanco();

    expect(bancoMock.execAsync)
      .toHaveBeenCalledWith(

        expect.stringContaining(
          'CREATE TABLE IF NOT EXISTS medicamentos'
        )

      );

  });

  test('Deve configurar o modo WAL', async () => {

    await database.inicializarBanco();

    expect(bancoMock.execAsync)
      .toHaveBeenCalledWith(

        expect.stringMatching(
          /PRAGMA\s+journal_mode\s*=\s*WAL/i
        )

      );

  });

  test('Deve criar o índice de usuário e horário', async () => {

    await database.inicializarBanco();

    expect(bancoMock.execAsync)
      .toHaveBeenCalledWith(

        expect.stringContaining(
          'idx_medicamentos_usuario_horario'
        )

      );

  });

  test('Deve consultar as colunas da tabela', async () => {

    await database.inicializarBanco();

    expect(bancoMock.getAllAsync)
      .toHaveBeenCalledWith(
        'PRAGMA table_info(medicamentos)'
      );

  });

});


describe('Migração do banco', () => {

  test('Deve adicionar notificacao_id quando a coluna não existe', async () => {

    bancoMock.getAllAsync.mockResolvedValue([

      { name: 'id' },

      { name: 'usuario_id' },

      { name: 'nome' },

      { name: 'horario' }

    ]);

    await database.inicializarBanco();

    expect(bancoMock.execAsync)
      .toHaveBeenCalledWith(

        expect.stringMatching(
          /ALTER TABLE medicamentos\s+ADD COLUMN notificacao_id/i
        )

      );

  });

  test('Não deve repetir a migração se a coluna já existe', async () => {

    await database.inicializarBanco();

    const comandos =
      bancoMock.execAsync.mock.calls.map(
        chamada => chamada[0]
      );

    const executouAlterTable =
      comandos.some(sql =>
        /ALTER TABLE/i.test(sql)
      );

    expect(executouAlterTable).toBe(false);

  });

  test('Deve propagar uma falha de inicialização', async () => {

    bancoMock.execAsync.mockRejectedValue(
      new Error('Falha ao inicializar banco')
    );

    await expect(

      database.inicializarBanco()

    ).rejects.toThrow(
      'Falha ao inicializar banco'
    );

  });

});