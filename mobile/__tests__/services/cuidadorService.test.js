import {
    listarCuidadores,
    removerCuidador
} from '../../src/services/cuidadorService';

import {
    requisicao
} from '../../src/services/apiService';


jest.mock('../../src/services/apiService', () => ({
    requisicao: jest.fn()
}));


const TOKEN = 'token-de-teste';

const CUIDADOR_ID = '674000000000000000000003';

const IDOSO_ID = '674000000000000000000001';


describe('cuidadorService', () => {

    beforeEach(() => {

        jest.resetAllMocks();

    });


    describe('listarCuidadores', () => {

        test('deve consultar os membros da equipe', async () => {

            const resposta = {
                idosoId: IDOSO_ID,
                total: 2,
                resumo: {
                    administradores: 1,
                    cuidadores: 1
                },
                cuidadores: [
                    {
                        id: CUIDADOR_ID,
                        nome: 'Pedro Lima',
                        papel: 'cuidador',
                        souEu: false
                    }
                ]
            };

            requisicao.mockResolvedValue(resposta);

            const resultado = await listarCuidadores(TOKEN);

            expect(requisicao).toHaveBeenCalledTimes(1);

            expect(requisicao).toHaveBeenCalledWith(
                '/cuidadores',
                {
                    method: 'GET',
                    token: TOKEN
                }
            );

            expect(resultado).toEqual(resposta);

        });


        test('deve rejeitar uma consulta sem token', async () => {

            await expect(
                listarCuidadores(null)
            ).rejects.toThrow('Sessão não encontrada.');

            expect(requisicao).not.toHaveBeenCalled();

        });


        test('deve propagar erro de sessão expirada', async () => {

            const erro = Object.assign(
                new Error('Sessão expirada.'),
                { status: 401 }
            );

            requisicao.mockRejectedValue(erro);

            await expect(
                listarCuidadores(TOKEN)
            ).rejects.toMatchObject({
                status: 401
            });

        });


        test('deve propagar erro de conexão', async () => {

            requisicao.mockRejectedValue(
                new Error('Não foi possível conectar ao servidor.')
            );

            await expect(
                listarCuidadores(TOKEN)
            ).rejects.toThrow(
                'Não foi possível conectar ao servidor.'
            );

        });

    });


    describe('removerCuidador', () => {

        test('deve solicitar a remoção de um cuidador', async () => {

            const resposta = {
                mensagem: 'Cuidador removido.',
                cuidador: {
                    id: CUIDADOR_ID,
                    nome: 'Pedro Lima'
                }
            };

            requisicao.mockResolvedValue(resposta);

            const resultado = await removerCuidador(
                TOKEN,
                CUIDADOR_ID
            );

            expect(requisicao).toHaveBeenCalledTimes(1);

            expect(requisicao).toHaveBeenCalledWith(
                `/cuidadores/${CUIDADOR_ID}`,
                {
                    method: 'DELETE',
                    token: TOKEN
                }
            );

            expect(resultado).toEqual(resposta);

        });


        test('deve rejeitar remoção sem token', async () => {

            await expect(
                removerCuidador(null, CUIDADOR_ID)
            ).rejects.toThrow('Sessão não encontrada.');

            expect(requisicao).not.toHaveBeenCalled();

        });


        test.each([
            null,
            undefined,
            '',
            '123',
            'id-invalido',
            123,
            'zzzzzzzzzzzzzzzzzzzzzzzz'
        ])('deve rejeitar ID inválido: %p', async (id) => {

            await expect(
                removerCuidador(TOKEN, id)
            ).rejects.toThrow(
                'Identificador do cuidador inválido.'
            );

            expect(requisicao).not.toHaveBeenCalled();

        });


        test.each([
            401,
            403,
            404,
            409,
            500
        ])('deve propagar erro HTTP %i', async (status) => {

            const erro = Object.assign(
                new Error('Erro na remoção.'),
                { status }
            );

            requisicao.mockRejectedValue(erro);

            await expect(
                removerCuidador(TOKEN, CUIDADOR_ID)
            ).rejects.toMatchObject({
                status
            });

        });


        test('deve propagar falha de comunicação', async () => {

            requisicao.mockRejectedValue(
                new Error('Tempo de conexão excedido.')
            );

            await expect(
                removerCuidador(TOKEN, CUIDADOR_ID)
            ).rejects.toThrow(
                'Tempo de conexão excedido.'
            );

        });

    });

});