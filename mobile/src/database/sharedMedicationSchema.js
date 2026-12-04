export const sharedMedicationSchema = `
CREATE TABLE IF NOT EXISTS medicamentos_compartilhados (
 usuario_id TEXT NOT NULL, idoso_id TEXT NOT NULL, client_id TEXT NOT NULL,
 servidor_id TEXT, nome TEXT NOT NULL, dosagem TEXT NOT NULL, horario TEXT NOT NULL,
 observacoes TEXT NOT NULL DEFAULT '', versao INTEGER NOT NULL CHECK(versao >= 0),
 excluido_em TEXT, estado TEXT NOT NULL CHECK(estado IN ('sincronizado','pendente','conflito','erro')),
 PRIMARY KEY(usuario_id, idoso_id, client_id), UNIQUE(usuario_id, idoso_id, servidor_id)
);
CREATE TABLE IF NOT EXISTS operacoes_pendentes (
 id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id TEXT NOT NULL, idoso_id TEXT NOT NULL,
 client_id TEXT NOT NULL, tipo TEXT NOT NULL CHECK(tipo IN ('criar','editar','excluir')),
 payload TEXT NOT NULL, criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(usuario_id, idoso_id, client_id)
);
CREATE TABLE IF NOT EXISTS preferencias_lembretes (
 usuario_id TEXT NOT NULL, idoso_id TEXT NOT NULL, client_id TEXT NOT NULL,
 ativo INTEGER NOT NULL CHECK(ativo IN (0,1)),
 PRIMARY KEY(usuario_id, idoso_id, client_id)
);
`;
