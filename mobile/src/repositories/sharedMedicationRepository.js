import { conectarBanco } from '../database/database';
import { sharedMedicationSchema } from '../database/sharedMedicationSchema';
import { escopo, validarClientId, campos } from '../validators/sharedMedicationValidator';
const filtro = 'usuario_id = ? AND idoso_id = ? AND client_id = ?';
export async function bancoCompartilhado() {
  const db = await conectarBanco();
  await db.execAsync(sharedMedicationSchema);
  return db;
}

export async function listarCompartilhados(ctx) {
  const scope = escopo(ctx);
  const db = await bancoCompartilhado();

  return db.getAllAsync(
    `SELECT *
     FROM medicamentos_compartilhados
     WHERE usuario_id = ?
       AND idoso_id = ?
       AND (
         excluido_em IS NULL
         OR estado = 'conflito'
       )
     ORDER BY horario, client_id`,
    scope
  );
}

async function fila(tx, chave, tipo, payload) {
  await tx.runAsync(`INSERT INTO operacoes_pendentes(usuario_id,idoso_id,client_id,tipo,payload) VALUES(?,?,?,?,?) ON CONFLICT(usuario_id,idoso_id,client_id) DO UPDATE SET tipo=excluded.tipo,payload=excluded.payload`, [...chave,tipo,JSON.stringify(payload)]);
}
export async function cadastrarCompartilhado(ctx, clientId, dados) {
  const chave = [...escopo(ctx,true),validarClientId(clientId)];
  const d = campos(dados);
  const db = await bancoCompartilhado();
  await db.withExclusiveTransactionAsync(async tx=>{
    await tx.runAsync(`INSERT INTO medicamentos_compartilhados(usuario_id,idoso_id,client_id,nome,dosagem,horario,observacoes,versao,estado) VALUES(?,?,?,?,?,?,?,0,'pendente')`, [...chave,d.nome,d.dosagem,d.horario,d.observacoes]);
    await fila(tx,chave,'criar',{clientId:chave[2],...d});
  });
  return chave[2];
}
async function alterar(ctx, clientId, dados, excluir) {
  const chave = [...escopo(ctx,true),validarClientId(clientId)];
  const d = excluir ? null : campos(dados);
  const db = await bancoCompartilhado();
  await db.withExclusiveTransactionAsync(async tx=>{
    const atual = await tx.getFirstAsync(`SELECT * FROM medicamentos_compartilhados WHERE ${filtro}`,chave);
    if (!atual || atual.excluido_em || !['sincronizado','pendente'].includes(atual.estado)) throw Error('Medicamento indisponível para alteração.');
    if (excluir && atual.versao===0) {
      for (const tabela of ['operacoes_pendentes','preferencias_lembretes','medicamentos_compartilhados']) await tx.runAsync(`DELETE FROM ${tabela} WHERE ${filtro}`,chave);
      return;
    }
    if (excluir) {
      await tx.runAsync(`UPDATE medicamentos_compartilhados SET excluido_em=?,estado='pendente' WHERE ${filtro}`,[new Date().toISOString(),...chave]);
      await fila(tx,chave,'excluir',{versao:atual.versao});
    } else {
      await tx.runAsync(`UPDATE medicamentos_compartilhados SET nome=?,dosagem=?,horario=?,observacoes=?,estado='pendente' WHERE ${filtro}`,[d.nome,d.dosagem,d.horario,d.observacoes,...chave]);
      await fila(tx,chave,atual.versao===0?'criar':'editar',atual.versao===0?{clientId:chave[2],...d}:{versao:atual.versao,...d});
    }
  });
}
export const editarCompartilhado = (ctx,id,dados)=>alterar(ctx,id,dados,false);
export const excluirCompartilhado = (ctx,id)=>alterar(ctx,id,null,true);
