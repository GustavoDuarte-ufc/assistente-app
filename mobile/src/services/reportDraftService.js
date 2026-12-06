
import * as Crypto from 'expo-crypto';

import {
  File,
  Directory,
  Paths,
} from 'expo-file-system';

import {
  getReportDraftDatabase,
} from '../database/reportDraftDatabase';

const LIMITE_AUDIO = 20 * 1024 * 1024;

function validarContexto(ctx) {
  if (!ctx?.usuarioId || !ctx?.idosoId) {
    throw new Error(
      'Ambiente de cuidado inválido.'
    );
  }

  return {
    usuarioId: String(ctx.usuarioId),
    idosoId: String(ctx.idosoId),
  };
}

function diretorioAudios() {
  const diretorio = new Directory(
    Paths.document,
    'report-drafts'
  );

  diretorio.create({
    intermediates: true,
    idempotent: true,
  });

  return diretorio;
}

function removerAudio(uri) {
  if (!uri) return;

  try {
    const diretorio = diretorioAudios();

    const arquivo = new File(uri);

    if (
      arquivo.uri.startsWith(
        `${diretorio.uri.replace(/\/$/, '')}/`
      ) &&
      arquivo.exists
    ) {
      arquivo.delete();
    }

  } catch {
    // Uma falha na limpeza não deve
    // invalidar a operação no banco.
  }
}

function copiarAudio(uri) {
  if (!uri) return null;

  const origem = new File(uri);

  if (!origem.exists || !origem.size) {
    throw new Error(
      'Arquivo de áudio indisponível.'
    );
  }

  if (origem.size > LIMITE_AUDIO) {
    throw new Error(
      'O áudio não pode ultrapassar 20 MB.'
    );
  }

  const extensao =
    origem.name.match(/\.[a-zA-Z0-9]+$/)?.[0]
    || '.m4a';

  const destino = new File(
    diretorioAudios(),
    `${Crypto.randomUUID()}${extensao}`
  );

  origem.copy(destino);

  return destino.uri;
}

function converterRegistro(registro) {
  if (!registro) return null;

  return {
    id: registro.id,
    modo: registro.modo,
    texto: registro.texto,
    audioUri: registro.audio_uri,

    rascunho: registro.rascunho_json
      ? JSON.parse(registro.rascunho_json)
      : null,

    dataReferencia: registro.data_referencia,
    criadoEm: registro.criado_em,
    atualizadoEm: registro.atualizado_em,
  };
}

export async function listarRascunhos(ctx) {
  const { usuarioId, idosoId } =
    validarContexto(ctx);

  const db = await getReportDraftDatabase();

  const registros = await db.getAllAsync(
    `
      SELECT *
      FROM report_drafts
      WHERE usuario_id = ?
        AND idoso_id = ?
      ORDER BY atualizado_em DESC
    `,
    [usuarioId, idosoId]
  );

  return registros.map(converterRegistro);
}

export async function buscarRascunho(ctx, id) {
  const { usuarioId, idosoId } =
    validarContexto(ctx);

  const db = await getReportDraftDatabase();

  const registro = await db.getFirstAsync(
    `
      SELECT *
      FROM report_drafts
      WHERE id = ?
        AND usuario_id = ?
        AND idoso_id = ?
    `,
    [id, usuarioId, idosoId]
  );

  return converterRegistro(registro);
}

export async function salvarRascunho(ctx, dados) {
  const { usuarioId, idosoId } =
    validarContexto(ctx);

  if (
    !['audio', 'texto', 'manual']
      .includes(dados.modo)
  ) {
    throw new Error('Tipo de relato inválido.');
  }

  if (
    !dados.texto?.trim() &&
    !dados.audioUri &&
    !dados.rascunho
  ) {
    throw new Error(
      'Não há informações para salvar.'
    );
  }

  const db = await getReportDraftDatabase();

  const id = dados.id || Crypto.randomUUID();

  const anterior = await buscarRascunho(ctx, id);

  if (dados.id && !anterior) {
    throw new Error(
      'Rascunho não encontrado.'
    );
  }

  let audioUri = null;
  let novoAudio = false;

  const agora = new Date().toISOString();

  try {
    if (dados.audioUri) {
      if (
        anterior?.audioUri === dados.audioUri
      ) {
        audioUri = anterior.audioUri;

      } else {
        audioUri = copiarAudio(dados.audioUri);
        novoAudio = true;
      }
    }

    await db.runAsync(
      `
        INSERT INTO report_drafts (
          id,
          usuario_id,
          idoso_id,
          modo,
          texto,
          audio_uri,
          rascunho_json,
          data_referencia,
          criado_em,
          atualizado_em
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

        ON CONFLICT(id) DO UPDATE SET
          modo = excluded.modo,
          texto = excluded.texto,
          audio_uri = excluded.audio_uri,
          rascunho_json = excluded.rascunho_json,
          data_referencia = excluded.data_referencia,
          atualizado_em = excluded.atualizado_em

        WHERE report_drafts.usuario_id =
          excluded.usuario_id

        AND report_drafts.idoso_id =
          excluded.idoso_id
      `,
      [
        id,
        usuarioId,
        idosoId,
        dados.modo,
        dados.texto || '',
        audioUri,

        dados.rascunho
          ? JSON.stringify(dados.rascunho)
          : null,

        dados.dataReferencia,
        anterior?.criadoEm || agora,
        agora,
      ]
    );

  } catch (erro) {
    if (novoAudio) {
      removerAudio(audioUri);
    }

    throw erro;
  }

  if (
    anterior?.audioUri &&
    anterior.audioUri !== audioUri
  ) {
    removerAudio(anterior.audioUri);
  }

  return buscarRascunho(ctx, id);
}

export async function excluirRascunho(ctx, id) {
  const { usuarioId, idosoId } =
    validarContexto(ctx);

  const db = await getReportDraftDatabase();

  const registro = await buscarRascunho(ctx, id);

  if (!registro) return false;

  const resultado = await db.runAsync(
    `
      DELETE FROM report_drafts
      WHERE id = ?
        AND usuario_id = ?
        AND idoso_id = ?
    `,
    [id, usuarioId, idosoId]
  );

  if (resultado.changes > 0) {
    removerAudio(registro.audioUri);
    return true;
  }

  return false;
}

export async function contarRascunhos(ctx) {
  const { usuarioId, idosoId } =
    validarContexto(ctx);

  const db = await getReportDraftDatabase();

  const resultado = await db.getFirstAsync(
    `
      SELECT COUNT(*) AS total
      FROM report_drafts
      WHERE usuario_id = ?
        AND idoso_id = ?
    `,
    [usuarioId, idosoId]
  );

  return resultado?.total || 0;
}
