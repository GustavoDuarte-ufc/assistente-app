import { bancoCompartilhado } from './sharedMedicationRepository';
import { escopo } from '../validators/sharedMedicationValidator';
export async function listarOperacoesPendentes(ctx) {
  const scope=escopo(ctx,true);
  const db=await bancoCompartilhado();
  const rows=await db.getAllAsync('SELECT * FROM operacoes_pendentes WHERE usuario_id=? AND idoso_id=? ORDER BY id',scope);
  return rows.map(row=>({...row,payload:JSON.parse(row.payload)}));
}
