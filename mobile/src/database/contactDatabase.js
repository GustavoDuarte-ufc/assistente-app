
import * as SQLite from 'expo-sqlite';

let databasePromise = null;

async function inicializarBanco() {
  const db = await SQLite.openDatabaseAsync(
    'contacts.db'
  );

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS contatos_enderecos (
      usuario_id TEXT NOT NULL,
      idoso_id TEXT NOT NULL,
      registro_id TEXT NOT NULL,
      tipo TEXT NOT NULL,
      nome TEXT NOT NULL,
      favorito INTEGER NOT NULL DEFAULT 0,
      versao INTEGER NOT NULL DEFAULT 1,
      dados_json TEXT NOT NULL,
      atualizado_em TEXT NOT NULL,

      PRIMARY KEY (
        usuario_id,
        idoso_id,
        registro_id
      )
    );

    CREATE INDEX IF NOT EXISTS idx_contatos_ambiente
    ON contatos_enderecos (
      usuario_id,
      idoso_id,
      tipo,
      favorito
    );

    CREATE TABLE IF NOT EXISTS contatos_sincronizacao (
      usuario_id TEXT NOT NULL,
      idoso_id TEXT NOT NULL,
      sincronizado_em TEXT NOT NULL,

      PRIMARY KEY (
        usuario_id,
        idoso_id
      )
    );
  `);

  return db;
}

export function getContactDatabase() {
  if (!databasePromise) {
    databasePromise = inicializarBanco()
      .catch(erro => {
        databasePromise = null;
        throw erro;
      });
  }

  return databasePromise;
}
