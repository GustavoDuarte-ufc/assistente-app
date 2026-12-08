
import * as SQLite from 'expo-sqlite';

let databasePromise = null;

export function getReportDraftDatabase() {
  if (!databasePromise) {
    databasePromise = inicializar().catch(erro => {
      databasePromise = null;
      throw erro;
    });
  }

  return databasePromise;
}

async function inicializar() {
  const db = await SQLite.openDatabaseAsync(
    'report_drafts.db'
  );

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS report_drafts (
      id TEXT PRIMARY KEY NOT NULL,
      usuario_id TEXT NOT NULL,
      idoso_id TEXT NOT NULL,

      modo TEXT NOT NULL
        CHECK(modo IN ('audio', 'texto', 'manual')),

      texto TEXT NOT NULL DEFAULT '',
      audio_uri TEXT,

      rascunho_json TEXT,
      data_referencia TEXT NOT NULL,

      criado_em TEXT NOT NULL,
      atualizado_em TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_report_drafts_scope
    ON report_drafts (
      usuario_id,
      idoso_id,
      atualizado_em
    );
  `);

  return db;
}
