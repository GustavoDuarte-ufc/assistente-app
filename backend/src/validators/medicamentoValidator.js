const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const limites = {nome:100,dosagem:50,horario:5,observacoes:500};
function validar(body, modo) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw Error('Dados inválidos.');
  const campos = modo === 'excluir' ? [] : Object.keys(limites);
  const extra = modo === 'criar' ? 'clientId' : 'versao';
  if (Object.keys(body).some(k=> !campos.includes(k) && k!==extra)) throw Error('Campo não permitido.');
  const dados = {};
  if (modo === 'criar') {
    if(typeof body.clientId !== 'string' || !uuid.test(body.clientId)) throw Error('clientId UUID v4 inválido.');
    dados.clientId=body.clientId.toLowerCase();
  } else {
    if(!Number.isSafeInteger(body.versao)||body.versao<1||body.versao>=Number.MAX_SAFE_INTEGER) throw Error('Versão inválida.');
    dados.versao=body.versao;
  }
  for(const k of campos) {
    if(modo==='editar' && !Object.hasOwn(body,k)) continue;
    const v=body[k]===undefined && k==='observacoes' ? '' : body[k];
    if(typeof v!=='string'||v.trim().length>limites[k]||(!v.trim()&&k!=='observacoes')) throw Error(`Campo ${k} inválido.`);
    dados[k]=v.trim();
    if(k==='horario'&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(dados[k])) throw Error('Horário inválido.');
  }
  if(modo==='editar'&&Object.keys(dados).length===1) throw Error('Nenhuma alteração informada.');
  return dados;
}
module.exports={validar};
