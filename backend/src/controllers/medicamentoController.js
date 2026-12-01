const mongoose=require('mongoose');
const crypto=require('node:crypto');
const Medicamento=require('../models/Medicamento');
const Idoso=require('../models/Idoso');
const {validar}=require('../validators/medicamentoValidator');
const erro=(res,status,mensagem,extra={})=>res.status(status).json({mensagem,...extra});
function publico(d){const { _id,hashCriacao,...resto }=d.toObject ? d.toObject():d;return {id:String(_id),...resto};}
function proteger(escrita,fn){return async(req,res)=>{
  try {
    const u=req.usuario;
    if(!u.idosoId||!['administrador','cuidador'].includes(u.papel)||(escrita&&u.papel!=='administrador')) return erro(res,403,'Você não possui permissão para realizar esta operação.');
    if(!await Idoso.exists({_id:u.idosoId})) return erro(res,403,'Ambiente de cuidado inválido.');
    if(req.params.id&&!mongoose.isObjectIdOrHexString(req.params.id)) return erro(res,400,'ID inválido.');
    await fn(req,res,{idosoId:u.idosoId});
  }catch(e){console.error('Falha em medicamentos:',e.name);return erro(res,500,'Erro interno.');}
};}
function entrada(req,res,modo){try{return validar(req.body,modo);}catch(e){erro(res,400,e.message);return null;}}
exports.listar=proteger(false,async(req,res,scope)=>{
  const docs=await Medicamento.find(scope).sort({horario:1,_id:1}).lean();
  res.json({idosoId:String(scope.idosoId),medicamentos:docs.map(publico)});
});
exports.buscar=proteger(false,async(req,res,scope)=>{
  const doc=await Medicamento.findOne({...scope,_id:req.params.id});
  if(!doc)return erro(res,404,'Medicamento não encontrado.');
  res.json({medicamento:publico(doc)});
});
exports.criar=proteger(true,async(req,res,scope)=>{
  const dados=entrada(req,res,'criar');if(!dados)return;
  const hashCriacao=crypto.createHash('sha256').update(JSON.stringify(dados)).digest('hex');
  try{
    const doc=await Medicamento.create({...dados,...scope,hashCriacao,criadoPor:req.usuario._id,atualizadoPor:req.usuario._id});
    return res.status(201).json({medicamento:publico(doc)});
  }catch(e){if(e.code!==11000)throw e;}
  const existente=await Medicamento.findOne({...scope,clientId:dados.clientId}).select('+hashCriacao');
  if(!existente)throw Error('Registro concorrente indisponível');
  if(existente.hashCriacao!==hashCriacao)return erro(res,409,'clientId já utilizado.',{medicamento:publico(existente)});
  res.json({medicamento:publico(existente)});
});
function alterar(modo){return proteger(true,async(req,res,scope)=>{
  const dados=entrada(req,res,modo);if(!dados)return;
  const {versao,...campos}=dados;
  const filtro={...scope,_id:req.params.id};
  const set={...campos,atualizadoPor:req.usuario._id};
  if(modo==='excluir')Object.assign(set,{excluidoEm:new Date(),excluidoPor:req.usuario._id});
  const doc=await Medicamento.findOneAndUpdate({...filtro,versao,excluidoEm:null},{$set:set,$inc:{versao:1}},{new:true,runValidators:true});
  if(doc)return res.json({medicamento:publico(doc)});
  const atual=await Medicamento.findOne(filtro);
  if(!atual)return erro(res,404,'Medicamento não encontrado.');
  return erro(res,409,'Medicamento alterado ou excluído. Revise a versão atual.',{medicamento:publico(atual)});
});}
exports.editar=alterar('editar');exports.excluir=alterar('excluir');
