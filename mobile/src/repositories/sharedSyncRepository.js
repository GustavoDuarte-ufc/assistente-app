import { bancoCompartilhado } from './sharedMedicationRepository';
import { escopo, validarClientId, campos } from '../validators/sharedMedicationValidator';
const filtro='usuario_id=? AND idoso_id=? AND client_id=?';
export function validarRemoto(ctx,m){
 const [,idoso]=escopo(ctx);
 if(!m || m.idosoId!==idoso || !/^[a-f0-9]{24}$/.test(m.id||'') || !Number.isSafeInteger(m.versao)||m.versao<1 || !(m.excluidoEm===null || typeof m.excluidoEm==='string' && Number.isFinite(Date.parse(m.excluidoEm)))) throw Error('Resposta remota inválida.');
 return {id:m.id,clientId:validarClientId(m.clientId),versao:m.versao,excluidoEm:m.excluidoEm,...campos({nome:m.nome,dosagem:m.dosagem,horario:m.horario,observacoes:m.observacoes})};
}
async function gravar(tx,chave,m){
 await tx.runAsync(`INSERT INTO medicamentos_compartilhados(usuario_id,idoso_id,client_id,servidor_id,nome,dosagem,horario,observacoes,versao,excluido_em,estado) VALUES(?,?,?,?,?,?,?,?,?,?,'sincronizado') ON CONFLICT(usuario_id,idoso_id,client_id) DO UPDATE SET servidor_id=excluded.servidor_id,nome=excluded.nome,dosagem=excluded.dosagem,horario=excluded.horario,observacoes=excluded.observacoes,versao=excluded.versao,excluido_em=excluded.excluido_em,estado='sincronizado' WHERE excluded.versao>=medicamentos_compartilhados.versao`,[...chave,m.id,m.nome,m.dosagem,m.horario,m.observacoes,m.versao,m.excluidoEm]);
}
export async function reservar(ctx){
 const scope=escopo(ctx,true),db=await bancoCompartilhado();let op;
 await db.withExclusiveTransactionAsync(async tx=>{
  op=await tx.getFirstAsync(`SELECT o.*,m.servidor_id FROM operacoes_pendentes o JOIN medicamentos_compartilhados m USING(usuario_id,idoso_id,client_id) WHERE o.usuario_id=? AND o.idoso_id=? AND m.estado IN ('pendente','erro') ORDER BY o.id LIMIT 1`,scope);
  if(op){op.payload=JSON.parse(op.payload);await tx.runAsync(`UPDATE medicamentos_compartilhados SET estado='erro' WHERE ${filtro}`,[...scope,op.client_id]);}
 });return op;
}
export async function confirmar(ctx,op,remoto){
 const m=validarRemoto(ctx,remoto),chave=[...escopo(ctx,true),op.client_id];
 if(m.clientId!==op.client_id || (op.servidor_id && m.id!==op.servidor_id)) throw Error('Identidade remota divergente.');
 const db=await bancoCompartilhado();await db.withExclusiveTransactionAsync(async tx=>{
  await gravar(tx,chave,m);await tx.runAsync(`DELETE FROM operacoes_pendentes WHERE ${filtro}`,chave);
 });
}
export async function bloquear(ctx,op){const db=await bancoCompartilhado();await db.runAsync(`UPDATE medicamentos_compartilhados SET estado='conflito' WHERE ${filtro}`,[...escopo(ctx,true),op.client_id]);}
export async function aplicarAgenda(ctx,resposta){
 const scope=escopo(ctx);if(resposta?.idosoId!==scope[1]||!Array.isArray(resposta.medicamentos))throw Error('Agenda inválida.');
 const lista=resposta.medicamentos.map(m=>validarRemoto(ctx,m));if(new Set(lista.map(m=>m.clientId)).size!==lista.length)throw Error('Agenda duplicada.');
 const db=await bancoCompartilhado();await db.withExclusiveTransactionAsync(async tx=>{for(const m of lista){const chave=[...scope,m.clientId];const local=await tx.getFirstAsync(`SELECT estado FROM medicamentos_compartilhados WHERE ${filtro}`,chave);if(!local||local.estado==='sincronizado')await gravar(tx,chave,m);}});
}
// Resolução explícita: descartar a alteração local somente após confirmação do usuário.
export async function aceitarVersaoServidor(ctx, remoto) {
  const m = validarRemoto(ctx, remoto);

  const chave = [
    ...escopo(ctx, true),
    m.clientId
  ];

  const db = await bancoCompartilhado();

  await db.withExclusiveTransactionAsync(async tx => {
    const local = await tx.getFirstAsync(
      `SELECT estado, servidor_id, versao
       FROM medicamentos_compartilhados
       WHERE ${filtro}`,
      chave
    );

    if (
      local?.estado !== 'conflito' ||
      (local.servidor_id && local.servidor_id !== m.id)
    ) {
      throw Error('Conflito indisponível.');
    }

    if (m.versao < local.versao) {
      throw Error('A versão recebida está desatualizada.');
    }

    await gravar(tx, chave, m);

    await tx.runAsync(
      `DELETE FROM operacoes_pendentes WHERE ${filtro}`,
      chave
    );
  });
}

export async function reaplicarVersaoLocal(ctx, remoto) {
  const m = validarRemoto(ctx, remoto);

  const chave = [
    ...escopo(ctx, true),
    m.clientId
  ];

  const db = await bancoCompartilhado();

  await db.withExclusiveTransactionAsync(async tx => {
    const local = await tx.getFirstAsync(
      `SELECT * FROM medicamentos_compartilhados
       WHERE ${filtro}`,
      chave
    );

    if (
      local?.estado !== 'conflito' ||
      (local.servidor_id && local.servidor_id !== m.id) ||
      m.versao < local.versao
    ) {
      throw Error('Conflito indisponível ou desatualizado.');
    }

    if (m.excluidoEm) {
      throw Error(
        'O medicamento foi excluído no servidor.'
      );
    }

    const operacao = await tx.getFirstAsync(
      `SELECT * FROM operacoes_pendentes
       WHERE ${filtro}`,
      chave
    );

    if (!operacao) {
      throw Error('Operação local não encontrada.');
    }

    const excluir = operacao.tipo === 'excluir';

    const payload = excluir
      ? { versao: m.versao }
      : {
          versao: m.versao,
          ...campos({
            nome: local.nome,
            dosagem: local.dosagem,
            horario: local.horario,
            observacoes: local.observacoes
          })
        };

    await tx.runAsync(
      `UPDATE medicamentos_compartilhados
       SET servidor_id = ?,
           versao = ?,
           estado = 'pendente'
       WHERE ${filtro}`,
      [m.id, m.versao, ...chave]
    );

    await tx.runAsync(
      `UPDATE operacoes_pendentes
       SET tipo = ?, payload = ?
       WHERE ${filtro}`,
      [
        excluir ? 'excluir' : 'editar',
        JSON.stringify(payload),
        ...chave
      ]
    );
  });
}