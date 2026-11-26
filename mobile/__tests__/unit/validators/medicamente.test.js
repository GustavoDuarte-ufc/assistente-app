
import {
  validarMedicamento
} from '../../../src/validators/medicamentoValidator';


describe('Validação de medicamentos', () => {

  let medicamentoValido;


  beforeEach(() => {

    medicamentoValido = {

      nome: 'Medicamento Teste',

      dosagem: '500 mg',

      horario: '08:00',

      observacoes: 'Observação de teste'

    };

  });


  test('Deve aceitar um medicamento válido', () => {

    const resultado =
      validarMedicamento(medicamentoValido);

    expect(resultado).toEqual(medicamentoValido);

  });


  test('Deve remover espaços desnecessários', () => {

    const dados = {

      ...medicamentoValido,

      nome: '  Medicamento Teste  ',

      dosagem: '  500 mg  ',

      horario: '  08:00  '

    };

    const resultado = validarMedicamento(dados);

    expect(resultado.nome)
      .toBe('Medicamento Teste');

    expect(resultado.dosagem)
      .toBe('500 mg');

    expect(resultado.horario)
      .toBe('08:00');

  });


  test('Deve rejeitar um nome vazio', () => {

    medicamentoValido.nome = '';

    expect(() =>
      validarMedicamento(medicamentoValido)
    ).toThrow('Informe o nome do medicamento.');

  });


  test('Deve rejeitar nome contendo apenas espaços', () => {

    medicamentoValido.nome = '   ';

    expect(() =>
      validarMedicamento(medicamentoValido)
    ).toThrow();

  });


  test('Deve rejeitar uma dosagem vazia', () => {

    medicamentoValido.dosagem = '';

    expect(() =>
      validarMedicamento(medicamentoValido)
    ).toThrow('Informe a dosagem do medicamento.');

  });


  test('Deve rejeitar um horário inválido', () => {

    medicamentoValido.horario = '25:00';

    expect(() =>
      validarMedicamento(medicamentoValido)
    ).toThrow();

  });


  test('Deve aceitar observações vazias', () => {

    medicamentoValido.observacoes = '';

    const resultado =
      validarMedicamento(medicamentoValido);

    expect(resultado.observacoes).toBe('');

  });


  test('Deve aceitar observações não informadas', () => {

    delete medicamentoValido.observacoes;

    const resultado =
      validarMedicamento(medicamentoValido);

    expect(resultado.observacoes).toBe('');

  });


  test('Deve rejeitar nomes maiores que 100 caracteres', () => {

    medicamentoValido.nome = 'A'.repeat(101);

    expect(() =>
      validarMedicamento(medicamentoValido)
    ).toThrow();

  });


  test('Deve rejeitar dosagens maiores que 50 caracteres', () => {

    medicamentoValido.dosagem = 'A'.repeat(51);

    expect(() =>
      validarMedicamento(medicamentoValido)
    ).toThrow();

  });


  test('Deve rejeitar observações maiores que 500 caracteres', () => {

    medicamentoValido.observacoes = 'A'.repeat(501);

    expect(() =>
      validarMedicamento(medicamentoValido)
    ).toThrow();

  });


  test('Deve aceitar os limites máximos permitidos', () => {

    medicamentoValido.nome = 'A'.repeat(100);

    medicamentoValido.dosagem = 'B'.repeat(50);

    medicamentoValido.observacoes = 'C'.repeat(500);

    const resultado =
      validarMedicamento(medicamentoValido);

    expect(resultado.nome).toHaveLength(100);

    expect(resultado.dosagem).toHaveLength(50);

    expect(resultado.observacoes).toHaveLength(500);

  });


  test('Deve rejeitar dados nulos', () => {

    expect(() => validarMedicamento(null))
      .toThrow();

  });

});
