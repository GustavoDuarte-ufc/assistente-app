
describe('Testes assíncronos', () => {

  test('Deve resolver uma Promise com sucesso', async () => {

    const consultar = jest.fn();

    consultar.mockResolvedValue({
      id: 1,
      nome: 'Medicamento Teste'
    });

    const resultado = await consultar();

    expect(resultado).toEqual({
      id: 1,
      nome: 'Medicamento Teste'
    });

  });


  test('Deve verificar uma Promise resolvida', async () => {

    const consultar = jest.fn();

    consultar.mockResolvedValue(100);

    await expect(consultar())
      .resolves.toBe(100);

  });


  test('Deve verificar uma Promise rejeitada', async () => {

    const consultar = jest.fn();

    consultar.mockRejectedValue(
      new Error('Falha no banco de dados')
    );

    await expect(consultar())
      .rejects.toThrow('Falha no banco de dados');

  });


  test('Deve simular uma falha seguida de sucesso', async () => {

    const consultar = jest.fn();

    consultar
      .mockRejectedValueOnce(
        new Error('Falha temporária')
      )
      .mockResolvedValueOnce(1);

    await expect(consultar())
      .rejects.toThrow('Falha temporária');

    await expect(consultar())
      .resolves.toBe(1);

    expect(consultar())
      .toBeUndefined();

    expect(consultar)
      .toHaveBeenCalledTimes(3);

  });

});
