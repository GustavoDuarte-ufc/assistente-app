
import {
  getContactDatabase,
} from '../database/contactDatabase';

function validarContexto(contexto) {
  if (
    !contexto?.usuarioId ||
    !contexto?.idosoId
  ) {
    throw new Error(
      'Ambiente de cuidado inválido.'
    );
  }

  return {
    usuarioId: String(contexto.usuarioId),
    idosoId: String(contexto.idosoId),
  };
}

function validarRegistro(registro, idosoId) {
  if (
    !registro ||
    typeof registro.id !== 'string' ||
    String(registro.idosoId) !== idosoId ||
    !['contato', 'endereco'].includes(
      registro.tipo
    ) ||
    typeof registro.nome !== 'string' ||
    typeof registro.favorito !== 'boolean' ||
    !Number.isSafeInteger(registro.versao) ||
    registro.versao < 1
  ) {
    throw new Error(
      'Registro inválido recebido do servidor.'
    );
  }
}

async function inserirRegistro(
  db,
  contexto,
  registro
) {
  await db.runAsync(`
    INSERT INTO contatos_enderecos (
      usuario_id,
      idoso_id,
      registro_id,
      tipo,
      nome,
      favorito,
      versao,
      dados_json,
      atualizado_em
    )

    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)

    ON CONFLICT (
      usuario_id,
      idoso_id,
      registro_id
    )

    DO UPDATE SET
      tipo = excluded.tipo,
      nome = excluded.nome,
      favorito = excluded.favorito,
      versao = excluded.versao,
      dados_json = excluded.dados_json,
      atualizado_em = excluded.atualizado_em

    WHERE excluded.versao >=
      contatos_enderecos.versao
  `, [
    contexto.usuarioId,
    contexto.idosoId,
    registro.id,
    registro.tipo,
    registro.nome,
    registro.favorito ? 1 : 0,
    registro.versao,
    JSON.stringify(registro),
    registro.updatedAt ||
      new Date().toISOString(),
  ]);
}

// CONSULTAR REGISTROS LOCAIS

export async function listarRegistrosLocais(
  contexto
) {
  const ctx = validarContexto(contexto);

  const db = await getContactDatabase();

  const registros = await db.getAllAsync(`
    SELECT dados_json
    FROM contatos_enderecos

    WHERE usuario_id = ?
      AND idoso_id = ?

    ORDER BY favorito DESC, nome ASC
  `, [
    ctx.usuarioId,
    ctx.idosoId,
  ]);

  return registros.map(item =>
    JSON.parse(item.dados_json)
  );
}

// BUSCAR REGISTRO LOCAL

export async function buscarRegistroLocal(
  contexto,
  id
) {
  const ctx = validarContexto(contexto);

  const db = await getContactDatabase();

  const registro = await db.getFirstAsync(`
    SELECT dados_json
    FROM contatos_enderecos

    WHERE usuario_id = ?
      AND idoso_id = ?
      AND registro_id = ?
  `, [
    ctx.usuarioId,
    ctx.idosoId,
    String(id),
  ]);

  return registro
    ? JSON.parse(registro.dados_json)
    : null;
}

// SALVAR OU ATUALIZAR REGISTRO LOCAL

export async function salvarRegistroLocal(
  contexto,
  registro
) {
  const ctx = validarContexto(contexto);

  validarRegistro(registro, ctx.idosoId);

  if (registro.excluidoEm) {
    return excluirRegistroLocal(
      ctx,
      registro.id
    );
  }

  const db = await getContactDatabase();

  await inserirRegistro(
    db,
    ctx,
    registro
  );
}

// EXCLUIR REGISTRO LOCAL

export async function excluirRegistroLocal(
  contexto,
  id
) {
  const ctx = validarContexto(contexto);

  const db = await getContactDatabase();

  await db.runAsync(`
    DELETE FROM contatos_enderecos

    WHERE usuario_id = ?
      AND idoso_id = ?
      AND registro_id = ?
  `, [
    ctx.usuarioId,
    ctx.idosoId,
    String(id),
  ]);
}

// SUBSTITUIR DADOS APÓS SINCRONIZAÇÃO

export async function substituirRegistrosLocais(
  contexto,
  resposta
) {
  const ctx = validarContexto(contexto);

  if (
    String(resposta?.idosoId) !== ctx.idosoId ||
    !Array.isArray(resposta?.registros) ||
    resposta.total !== resposta.registros.length ||
    typeof resposta.sincronizadoEm !== 'string' ||
    !Number.isFinite(
      Date.parse(resposta.sincronizadoEm)
    )
  ) {
    throw new Error(
      'Resposta de sincronização inválida.'
    );
  }

  const ids = new Set();

  for (const registro of resposta.registros) {
    validarRegistro(registro, ctx.idosoId);

    if (ids.has(registro.id)) {
      throw new Error(
        'Registros duplicados na sincronização.'
      );
    }

    ids.add(registro.id);
  }

  const ativos = resposta.registros.filter(
    registro => !registro.excluidoEm
  );

  const db = await getContactDatabase();

  await db.withExclusiveTransactionAsync(
    async transacao => {

      // Remove a versão anterior da lista.
      await transacao.runAsync(`
        DELETE FROM contatos_enderecos

        WHERE usuario_id = ?
          AND idoso_id = ?
      `, [
        ctx.usuarioId,
        ctx.idosoId,
      ]);

      // Insere apenas os registros ativos.
      for (const registro of ativos) {
        await inserirRegistro(
          transacao,
          ctx,
          registro
        );
      }

      // Registra a sincronização concluída.
      await transacao.runAsync(`
        INSERT INTO contatos_sincronizacao (
          usuario_id,
          idoso_id,
          sincronizado_em
        )

        VALUES (?, ?, ?)

        ON CONFLICT (
          usuario_id,
          idoso_id
        )

        DO UPDATE SET
          sincronizado_em =
            excluded.sincronizado_em
      `, [
        ctx.usuarioId,
        ctx.idosoId,
        resposta.sincronizadoEm,
      ]);
    }
  );

  return {
    recebidos: ativos.length,
    sincronizadoEm: resposta.sincronizadoEm,
  };
}

// CONSULTAR ÚLTIMA SINCRONIZAÇÃO

export async function obterUltimaSincronizacao(
  contexto
) {
  const ctx = validarContexto(contexto);

  const db = await getContactDatabase();

  const resultado = await db.getFirstAsync(`
    SELECT sincronizado_em

    FROM contatos_sincronizacao

    WHERE usuario_id = ?
      AND idoso_id = ?
  `, [
    ctx.usuarioId,
    ctx.idosoId,
  ]);

  return resultado?.sincronizado_em || null;
}

// LIMPAR CACHE DE UM AMBIENTE

export async function limparRegistrosLocais(
  contexto
) {
  const ctx = validarContexto(contexto);

  const db = await getContactDatabase();

  await db.withExclusiveTransactionAsync(
    async transacao => {

      await transacao.runAsync(`
        DELETE FROM contatos_enderecos

        WHERE usuario_id = ?
          AND idoso_id = ?
      `, [
        ctx.usuarioId,
        ctx.idosoId,
      ]);

      await transacao.runAsync(`
        DELETE FROM contatos_sincronizacao

        WHERE usuario_id = ?
          AND idoso_id = ?
      `, [
        ctx.usuarioId,
        ctx.idosoId,
      ]);
    }
  );
}
