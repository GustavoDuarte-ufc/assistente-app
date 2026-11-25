import {
  conectarBanco
} from '../database/database';


// CREATE - CADASTRAR

export async function inserirMedicamento(usuarioId, dados) {

  const db = await conectarBanco();

  const resultado = await db.runAsync(

    `INSERT INTO medicamentos
      (usuario_id, nome, dosagem, horario, observacoes)
     VALUES (?, ?, ?, ?, ?)`,

    [
      usuarioId,
      dados.nome,
      dados.dosagem,
      dados.horario,
      dados.observacoes
    ]

  );

  return resultado.lastInsertRowId;

}


// READ - LISTAR TODOS

export async function listarMedicamentos(usuarioId) {

  const db = await conectarBanco();

  const medicamentos = await db.getAllAsync(

    `SELECT * FROM medicamentos
     WHERE usuario_id = ?
     ORDER BY horario ASC, id ASC`,

    [usuarioId]

  );

  return medicamentos;

}


// READ - BUSCAR POR ID

export async function buscarMedicamento(usuarioId, id) {

  const db = await conectarBanco();

  const medicamento = await db.getFirstAsync(

    `SELECT * FROM medicamentos
     WHERE id = ? AND usuario_id = ?`,

    [id, usuarioId]

  );

  return medicamento;

}


// UPDATE - ATUALIZAR

export async function atualizarMedicamento(
  usuarioId,
  id,
  dados
) {

  const db = await conectarBanco();

  const resultado = await db.runAsync(

    `UPDATE medicamentos
     SET nome = ?,
         dosagem = ?,
         horario = ?,
         observacoes = ?
     WHERE id = ? AND usuario_id = ?`,

    [
      dados.nome,
      dados.dosagem,
      dados.horario,
      dados.observacoes,
      id,
      usuarioId
    ]

  );

  return resultado.changes;

}


// DELETE - EXCLUIR

export async function excluirMedicamento(usuarioId, id) {

  const db = await conectarBanco();

  const resultado = await db.runAsync(

    `DELETE FROM medicamentos
     WHERE id = ? AND usuario_id = ?`,

    [id, usuarioId]

  );

  return resultado.changes;

}


export async function atualizarNotificacao(
  usuarioId,
  medicamentoId,
  notificacaoId
) {

  const db = await conectarBanco();

  const resultado = await db.runAsync(

    `UPDATE medicamentos

     SET notificacao_id = ?

     WHERE id = ? AND usuario_id = ?`,

    [

      notificacaoId,

      medicamentoId,

      usuarioId

    ]

  );

  return resultado.changes;

}

