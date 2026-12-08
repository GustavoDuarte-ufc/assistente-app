import { validarRespostaCancelamento } from '../../../src/utils/conviteValidator';
const esperado = {id: 'a'.repeat(24), email: 'cuidador@exemplo.com'};
const convite = {...esperado, status: 'cancelado'};
test('confirma cancelamento válido', () => {
    expect(validarRespostaCancelamento({convite}, esperado)).toEqual(convite);
});
test.each([null, {}, {convite: {...convite, id: 'outro'}}, {convite: {...convite, email: 'outro@exemplo.com'}}, {convite: {...convite, status: 'pendente'}}])('rejeita resposta inconsistente', resposta => {
    expect(() => validarRespostaCancelamento(resposta, esperado)).toThrow();
});
