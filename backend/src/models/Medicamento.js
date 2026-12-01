const mongoose=require('mongoose');
const ref=(model,required=true)=>({type:mongoose.Schema.Types.ObjectId,ref:model,required});
const schema=new mongoose.Schema({
  clientId:{type:String,required:true,immutable:true},
  idosoId:{...ref('Idoso'),immutable:true},
  nome:{type:String,required:true,maxlength:100,trim:true},
  dosagem:{type:String,required:true,maxlength:50,trim:true},
  horario:{type:String,required:true,match:/^([01]\d|2[0-3]):[0-5]\d$/},
  observacoes:{type:String,default:'',maxlength:500},
  versao:{type:Number,required:true,default:1,min:1},
  criadoPor:{...ref('User'),immutable:true}, atualizadoPor:ref('User'),
  excluidoEm:{type:Date,default:null}, excluidoPor:{...ref('User',false),default:null},
  hashCriacao:{type:String,required:true,immutable:true,select:false}
},{timestamps:true,collection:'medicamentos',versionKey:false});
schema.index({idosoId:1,clientId:1},{unique:true});
module.exports=mongoose.model('Medicamento',schema);
