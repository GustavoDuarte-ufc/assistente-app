
import { requisicao } from '../../src/services/apiService';

import {
    criarConvite,
    listarConvites,
    aceitarConvite,
    cancelarConvite
} from '../../src/services/conviteService';

jest.mock('../../src/services/apiService', () => ({
    requisicao: jest.fn()
}));

describe('conviteService', () => {
    const token = 'token-de-teste';
    const conviteId = '674000000000000000000001';
    const codigo = 'a'.repeat(64);

    beforeEach(() => {
        jest.resetAllMocks();
    });

    test('deve criar um convite', async () => {
        const resposta = {
            mensagem: 'Convite criado com sucesso.',
            convite: {
                id: conviteId,
                email: 'cuidador@exemplo.com',
                codigo,
                status: 'pendente'
            }
        };

        requisicao.mockResolvedValue(resposta);

        const resultado = await criarConvite(
            token,
            'cuidador@exemplo.com'
        );

        expect(requisicao).toHaveBeenCalledWith(
            '/convites',
            {
                method: 'POST',
                token,
                body: {
                    email: 'cuidador@exemplo.com'
                }
            }
        );

        expect(resultado).toEqual(resposta);
    });

    test('deve normalizar o email do destinatário', async () => {
        requisicao.mockResolvedValue({});

        await criarConvite(
            token,
            '  CUIDADOR@EXEMPLO.COM  '
        );

        expect(requisicao).toHaveBeenCalledWith(
            '/convites',
            {
                method: 'POST',
                token,
                body: {
                    email: 'cuidador@exemplo.com'
                }
            }
        );
    });

    test('deve listar os convites', async () => {
        const resposta = {
            idosoId: '674000000000000000000002',
            total: 0,
            resumo: {
                pendentes: 0,
                aceitos: 0,
                cancelados: 0,
                expirados: 0
            },
            convites: []
        };

        requisicao.mockResolvedValue(resposta);

        const resultado = await listarConvites(token);

        expect(requisicao).toHaveBeenCalledWith(
            '/convites',
            {
                method: 'GET',
                token
            }
        );

        expect(resultado).toEqual(resposta);
    });

    test('deve aceitar um convite', async () => {
        const resposta = {
            mensagem: 'Convite aceito com sucesso.',
            idosoId: '674000000000000000000002',
            papel: 'cuidador'
        };

        requisicao.mockResolvedValue(resposta);

        const resultado = await aceitarConvite(
            token,
            codigo
        );

        expect(requisicao).toHaveBeenCalledWith(
            '/convites/aceitar',
            {
                method: 'POST',
                token,
                body: {
                    codigo
                }
            }
        );

        expect(resultado).toEqual(resposta);
    });

    test('deve cancelar um convite', async () => {
        const resposta = {
            mensagem: 'Convite cancelado com sucesso.',
            convite: {
                id: conviteId,
                status: 'cancelado'
            }
        };

        requisicao.mockResolvedValue(resposta);

        const resultado = await cancelarConvite(
            token,
            conviteId
        );

        expect(requisicao).toHaveBeenCalledWith(
            `/convites/${conviteId}/cancelar`,
            {
                method: 'PATCH',
                token
            }
        );

        expect(resultado).toEqual(resposta);
    });

    test.each([
        [criarConvite, [token, 'cuidador@exemplo.com']],
        [listarConvites, [token]],
        [aceitarConvite, [token, codigo]],
        [cancelarConvite, [token, conviteId]]
    ])(
        'deve propagar erros da função %p',
        async (funcao, argumentos) => {
            const erro = new Error('Falha na requisição');

            requisicao.mockRejectedValue(erro);

            await expect(
                funcao(...argumentos)
            ).rejects.toBe(erro);
        }
    );
});
