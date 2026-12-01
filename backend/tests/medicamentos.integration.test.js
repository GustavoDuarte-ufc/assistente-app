// Executar somente contra banco descartável, com servidor exclusivo de testes.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const Medicamento = require('../src/models/Medicamento');
const Convite = require('../src/models/Convite');
const User = require('../src/models/User');
const Idoso = require('../src/models/Idoso');
const base = 'http://127.0.0.1:3001/api';
const dbName = 'agenda_app_test';
async function req(path, method='GET', token, body) {
  const r = await fetch(base+path, {method, headers: {'Content-Type':'application/json', ...(token ? {Authorization:`Bearer ${token}`} : {})}, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(30000)});
  return {status:r.status, data:await r.json()};
}
test('Integração de medicamentos em banco descartável', async t => {
  assert.ok(process.env.TEST_MONGO_URI, 'Configure TEST_MONGO_URI');
  const health = await req('/health');
  assert.equal(health.data.ambiente, dbName, 'Servidor de testes obrigatório');
  await mongoose.connect(process.env.TEST_MONGO_URI,{dbName});
  const prefix = `teste-${crypto.randomUUID()}`;
  const emails=[];
  const idosos=[];
  t.after(async()=>{
    try { await Medicamento.deleteMany({idosoId:{$in:idosos}}); await Convite.deleteMany({idosoId:{$in:idosos}}); await User.deleteMany({email:{$in:emails}}); await Idoso.deleteMany({_id:{$in:idosos}}); } finally { await mongoose.disconnect(); }
  });
  async function conta(sufixo, admin=false){
    const email=`${prefix}-${sufixo}@example.invalid`; emails.push(email);
    const senha=crypto.randomBytes(18).toString('hex');
    assert.equal((await req('/auth/register','POST',null,{nome:'Conta teste',email,senha})).status,201);
    const login=await req('/auth/login','POST',null,{email,senha}); assert.equal(login.status,200);
    const token=login.data.token;
    if(admin){assert.equal((await req('/idosos','POST',token,{nome:'Idoso teste',dataNascimento:'1940-01-01'})).status,201); const u=await User.findOne({email}); assert.ok(u?.idosoId, 'Servidor e teste devem usar o mesmo banco'); idosos.push(u.idosoId);}
    return {email,token};
  }
  const a=await conta('a',true), b=await conta('b',true), c=await conta('c'), d=await conta('d');
  const convite=await req('/convites','POST',a.token,{email:c.email}); assert.equal(convite.status,201);
  assert.equal((await req('/convites/aceitar','POST',c.token,{codigo:convite.data.convite.codigo})).status,200);
  const path='/medicamentos';
  const dados={clientId:crypto.randomUUID(),nome:'Exemplo fictício',dosagem:'1 unidade',horario:'08:00'};
  const call=(method,token,body,id)=>req(path+(id?'/'+id:''),method,token,body);
  assert.equal((await call('GET')).status,401);
  assert.equal((await call('GET',d.token)).status,403);
  assert.equal((await call('POST',c.token,dados)).status,403);
  const rs=await Promise.all([call('POST',a.token,dados),call('POST',a.token,dados)]);
  assert.deepEqual(rs.map(r=>r.status).sort(),[200,201]);
  const m=rs[0].data.medicamento; assert.equal(m.id,rs[1].data.medicamento.id); assert.equal(m.versao,1);
  assert.equal(m.hashCriacao,undefined);
  assert.equal((await call('POST',a.token,{...dados,horario:'10:00'})).status,409);
  assert.equal((await call('GET',c.token)).data.medicamentos.length,1);
  assert.equal((await call('GET',b.token)).data.medicamentos.length,0);
  assert.equal((await call('GET',b.token,undefined,m.id)).status,404);
  for(const method of ['PATCH','DELETE']){
    assert.equal((await call(method,c.token,{versao:1},m.id)).status,403);
    assert.equal((await call(method,b.token,method==='PATCH'?{versao:1,horario:'09:00'}:{versao:1},m.id)).status,404);
  }
  const edits=await Promise.all(['09:00','10:00'].map(horario=>call('PATCH',a.token,{versao:1,horario},m.id)));
  assert.deepEqual(edits.map(r=>r.status).sort(),[200,409]);
  assert.equal(edits.find(r=>r.status===409).data.medicamento.versao,2);
  assert.equal((await call('DELETE',a.token,{versao:1},m.id)).status,409);
  assert.equal((await call('DELETE',a.token,{versao:2},m.id)).status,200);
  const tomb=(await call('GET',c.token)).data.medicamentos[0]; assert.ok(tomb.excluidoEm); assert.equal(tomb.versao,3);
  assert.equal((await call('PATCH',a.token,{versao:3,horario:'11:00'},m.id)).status,409);
  assert.equal((await call('POST',a.token,dados)).data.medicamento.versao,3);
});
