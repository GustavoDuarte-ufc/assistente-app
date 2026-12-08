
describe('Fundamentos de mocks', () => {

  test('Deve verificar se uma função foi chamada', () => {

    const funcao = jest.fn();

    funcao();

    expect(funcao).toHaveBeenCalled();

  });


  test('Deve verificar a quantidade de chamadas', () => {

    const funcao = jest.fn();

    funcao();
    funcao();
    funcao();

    expect(funcao).toHaveBeenCalledTimes(3);

  });


  test('Deve verificar os argumentos recebidos', () => {

    const funcao = jest.fn();

    funcao('usuario123', 1);

    expect(funcao).toHaveBeenCalledWith(
      'usuario123',
      1
    );

  });

});


describe('Retornos de funções mock', () => {

  test('Deve retornar um valor fixo', () => {

    const funcao = jest.fn();

    funcao.mockReturnValue(100);

    expect(funcao()).toBe(100);

  });


  test('Deve retornar valores diferentes por chamada', () => {

    const funcao = jest.fn();

    funcao
      .mockReturnValueOnce(10)
      .mockReturnValueOnce(20)
      .mockReturnValue(30);

    expect(funcao()).toBe(10);

    expect(funcao()).toBe(20);

    expect(funcao()).toBe(30);

    expect(funcao()).toBe(30);

  });


  test('Deve executar uma implementação personalizada', () => {

    const somar = jest.fn();

    somar.mockImplementation((a, b) => a + b);

    expect(somar(2, 3)).toBe(5);

    expect(somar(10, 20)).toBe(30);

    expect(somar).toHaveBeenCalledTimes(2);

  });

});
