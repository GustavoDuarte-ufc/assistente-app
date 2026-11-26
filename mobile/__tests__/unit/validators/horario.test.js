
import {
  validarHorario
} from '../../../src/validators/medicamentoValidator';


describe('Validação de horários', () => {

  test.each([

    '00:00',
    '08:30',
    '12:00',
    '20:45',
    '23:59'

  ])('Deve aceitar o horário %s', horario => {

    expect(validarHorario(horario))
      .toBe(horario);

  });


  test.each([

    '24:00',
    '25:30',
    '12:60',
    '8:30',
    '08:3',
    'abc',
    '',
    null,
    undefined,
    1230

  ])('Deve rejeitar o horário %p', horario => {

    expect(() => validarHorario(horario))
      .toThrow();

  });

});
