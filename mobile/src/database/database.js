
import * as SQLite from 'expo-sqlite';

let bancoPromise = null;


export function conectarBanco() {

  if (!bancoPromise) {

    bancoPromise = SQLite.openDatabaseAsync('agenda.db')
      .catch(erro => {

        bancoPromise = null;

        throw erro;

      });

  }

  return bancoPromise;

}


export async function inicializarBanco() {

  const db = await conectarBanco();

  await db.execAsync(`

    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS medicamentos (

      id INTEGER PRIMARY KEY AUTOINCREMENT,

      usuario_id TEXT NOT NULL,

      nome TEXT NOT NULL,

      dosagem TEXT NOT NULL,

      horario TEXT NOT NULL,

      observacoes TEXT DEFAULT '',

      criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

      notificacao_id TEXT DEFAULT NULL

    );

    CREATE INDEX IF NOT EXISTS idx_medicamentos_usuario_horario

    ON medicamentos (usuario_id, horario);

  `);


  // Consultar as colunas existentes

  const colunas = await db.getAllAsync(
    'PRAGMA table_info(medicamentos)'
  );


  // Verificar se a nova coluna existe

  const possuiNotificacaoId = colunas.some(

    coluna => coluna.name === 'notificacao_id'

  );


  // Realizar a migração, caso necessário

  if (!possuiNotificacaoId) {

    await db.execAsync(`

      ALTER TABLE medicamentos

      ADD COLUMN notificacao_id TEXT DEFAULT NULL;

    `);

    console.log('Migração do SQLite realizada.');

  }


  console.log('Banco SQLite inicializado com sucesso!');

}
