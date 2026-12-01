// Executar somente contra banco descartável, com servidor exclusivo de testes.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const Convite = require('../src/models/Convite');
const User = require('../src/models/User');
const Idoso = require('../src/models/Idoso');
const base = 'http://127.0.0.1:3001/api';
const dbName = 'agenda_app_test';
async function req(path, method='GET', token, body) {
  const r = await fetch(base+path, {method, headers: {'Content-Type':'application/json', ...(token ? {Authorization:`Bearer ${token}`} : {})}, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(30000)});
  return {status:r.status, data:await r.json()};
}
test('Integração de convites em banco descartável', async t => {
  assert.ok(process.env.TEST_MONGO_URI, 'Configure TEST_MONGO_URI');
  const health = await req('/health');
  assert.equal(health.data.ambiente, dbName, 'Servidor de testes obrigatório');
  await mongoose.connect(process.env.TEST_MONGO_URI,{dbName});
  const prefix = `teste-${crypto.randomUUID()}`;
  const emails=[];
  const idosos=[];
  t.after(async()=>{
    try { await Convite.deleteMany({idosoId:{$in:idosos}}); await User.deleteMany({email:{$in:emails}}); await Idoso.deleteMany({_id:{$in:idosos}}); } finally { await mongoose.disconnect(); }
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
  const a=await conta('a',true), b=await conta('b',true), c=await conta('c'), d=await conta('d'), e=await conta('e');
  const criar=async(admin,dest)=>{const r=await req('/convites','POST',admin.token,{email:dest.email});assert.equal(r.status,201);return r.data.convite;};
  const aceitar=(dest,convite)=>req('/convites/aceitar','POST',dest.token,{codigo:convite.codigo});
  const cancelar=(admin,convite)=>req(`/convites/${convite.id}/cancelar`,'PATCH',admin.token);
  await t.test('autenticação e permissões',async()=>{
    assert.equal((await req('/convites')).status,401);
    assert.equal((await req('/convites','GET','invalido')).status,401);
    assert.equal((await req('/convites','GET',c.token)).status,403);
    assert.equal((await req('/convites','POST',c.token,{email:d.email})).status,403);
  });
  const x=await criar(a,c);
  await t.test('hash, isolamento e destinatário',async()=>{
    const doc=await Convite.findById(x.id).select('+tokenHash').lean();
    assert.equal(doc.tokenHash,crypto.createHash('sha256').update(x.codigo).digest('hex'));
    assert.equal(doc.codigo,undefined);
    const lista=await req('/convites','GET',a.token); assert.equal(lista.status,200);
    assert.ok(!JSON.stringify(lista.data).includes(x.codigo)); assert.ok(!JSON.stringify(lista.data).includes(doc.tokenHash));
    assert.equal((await cancelar(b,x)).status,404);
    assert.equal((await aceitar(d,x)).status,404);
    assert.equal((await cancelar(c,x)).status,403);
  });
  await t.test('aceitação concorrente entre ambientes e reutilização',async()=>{
    const y=await criar(b,c);
    const resultados=await Promise.all([aceitar(c,x),aceitar(c,y)]);
    assert.deepEqual(resultados.map(r=>r.status).sort(),[200,409]);
    const docs=await Convite.find({_id:{$in:[x.id,y.id]}}).lean();
    const aceitos=docs.filter(v=>v.status==='aceito'); assert.equal(aceitos.length,1);
    const u=await User.findOne({email:c.email}); assert.equal(String(u.idosoId),String(aceitos[0].idosoId));
    assert.equal((await aceitar(c,aceitos[0]._id.toString()===x.id?x:y)).status,409);
    assert.equal((await req('/convites','POST',a.token,{email:c.email})).status,409);
  });
  await t.test('expiração e cancelamento',async()=>{
    const v=await criar(a,d); await Convite.updateOne({_id:v.id},{$set:{expiraEm:new Date(Date.now()-60000)}});
    assert.equal((await aceitar(d,v)).status,410); assert.equal((await cancelar(a,v)).status,410);
    const w=await criar(a,d); assert.equal((await cancelar(a,w)).status,200); assert.equal((await aceitar(d,w)).status,409);
    assert.equal((await User.findOne({email:d.email})).idosoId,null);
  });
  await t.test('criação concorrente e corrida aceitar/cancelar',async()=>{
    const rs=await Promise.all(Array.from({length:5},()=>req('/convites','POST',a.token,{email:e.email})));
    assert.deepEqual(rs.map(r=>r.status).sort(),[201,409,409,409,409]);
    const v=rs.find(r=>r.status===201).data.convite;
    const race=await Promise.all([aceitar(e,v),cancelar(a,v)]);
    assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
    const doc=await Convite.findById(v.id); const u=await User.findOne({email:e.email});
    assert.equal(Boolean(u.idosoId),doc.status==='aceito');
  });
});
