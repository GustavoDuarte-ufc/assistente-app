const {test}=require('node:test');const assert=require('node:assert/strict');const {validar}=require('../src/validators/medicamentoValidator');
const base={clientId:'12345678-1234-4234-8234-123456789abc',nome:' Exemplo ',dosagem:'1 unidade',horario:'08:00'};
test('normalização',()=>assert.equal(validar(base,'criar').nome,'Exemplo'));
for(const [campo,valor] of [['nome',''],['dosagem',1],['horario','24:00'],['observacoes','a'.repeat(501)],['clientId','x'],['idosoId','x'],['versao',1]])test(`rejeita ${campo}`,()=>assert.throws(()=>validar({...base,[campo]:valor},'criar')));
test('edição parcial',()=>assert.deepEqual(validar({versao:1,horario:'09:00'},'editar'),{versao:1,horario:'09:00'}));
test('edição vazia',()=>assert.throws(()=>validar({versao:1},'editar')));
test('exclusão',()=>assert.deepEqual(validar({versao:2},'excluir'),{versao:2}));
test('versão inválida',()=>assert.throws(()=>validar({versao:0},'excluir')));
