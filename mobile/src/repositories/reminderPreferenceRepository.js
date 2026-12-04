import { bancoCompartilhado } from './sharedMedicationRepository';
import { escopo, validarClientId } from '../validators/sharedMedicationValidator';
export async function definirLembrete(ctx,id,ativo) {
  const chave=[...escopo(ctx),validarClientId(id)];
  if(typeof ativo!=='boolean') throw Error('Preferência inválida.');
  const db=await bancoCompartilhado();
  await db.withExclusiveTransactionAsync(async tx=>{
    const row=await tx.getFirstAsync('SELECT client_id FROM medicamentos_compartilhados WHERE usuario_id=? AND idoso_id=? AND client_id=? AND excluido_em IS NULL',chave);
    if(!row) throw Error('Medicamento indisponível.');
    await tx.runAsync('INSERT INTO preferencias_lembretes(usuario_id,idoso_id,client_id,ativo) VALUES(?,?,?,?) ON CONFLICT(usuario_id,idoso_id,client_id) DO UPDATE SET ativo=excluded.ativo',[...chave,Number(ativo)]);
  });
}
export async function listarPreferencias(ctx) {
  const scope=escopo(ctx);
  const db=await bancoCompartilhado();
  return db.getAllAsync('SELECT * FROM preferencias_lembretes WHERE usuario_id=? AND idoso_id=?',scope);
}
