import { validarMedicamento } from './medicamentoValidator';
const oid = /^[a-f0-9]{24}$/i;
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
export function escopo(contexto, escrita = false) {
  if (!contexto || typeof contexto.usuarioId !== 'string' || !oid.test(contexto.usuarioId) || typeof contexto.idosoId !== 'string' || !oid.test(contexto.idosoId) || !['administrador','cuidador'].includes(contexto.papel)) throw Error('Ambiente inválido.');
  if (escrita && contexto.papel !== 'administrador') throw Error('Operação exclusiva do administrador.');
  return [contexto.usuarioId.toLowerCase(), contexto.idosoId.toLowerCase()];
}
export function validarClientId(id) {
  if (typeof id !== 'string' || !uuid.test(id)) throw Error('UUID inválido.');
  return id.toLowerCase();
}
export function campos(dados) {
  if (!dados || typeof dados !== 'object' || Array.isArray(dados) || Object.keys(dados).some(k=>!['nome','dosagem','horario','observacoes'].includes(k)) || (dados.observacoes !== undefined && typeof dados.observacoes !== 'string')) throw Error('Dados inválidos.');
  return validarMedicamento(dados);
}
