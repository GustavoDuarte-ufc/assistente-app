
import {
  validarUsuario,
  validarId
} from '../../../src/validators/medicamentoValidator';


describe('Validação de usuários', () => {

  test('Deve aceitar um identificador válido', () => {

    expect(() =>
      validarUsuario('usuario123')
    ).not.toThrow();

  });


  test.each([

    '',
    '   ',
    null,
    undefined,
    123

  ])('Deve rejeitar o usuário %p', usuarioId => {

    expect(() =>
      validarUsuario(usuarioId)
    ).toThrow();

  });

});


describe('Validação de IDs de medicamentos', () => {

  test.each([

    1,
    10,
    100

  ])('Deve aceitar o ID %p', id => {

    expect(() => validarId(id))
      .not.toThrow();

  });


  test.each([

    0,
    -1,
    1.5,
    '1',
    null,
    undefined,
    NaN

  ])('Deve rejeitar o ID %p', id => {

    expect(() => validarId(id))
      .toThrow();

  });

});
