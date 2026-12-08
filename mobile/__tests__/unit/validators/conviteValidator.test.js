
import {
    normalizarEmail,
    validarEmailConvite,
    validarRespostaCriacao
} from '../../../src/utils/conviteValidator';

describe('conviteValidator', () => {

    const email = 'cuidador@exemplo.com';

    const administrador = 'admin@exemplo.com';

    function criarResposta() {

        return {
            mensagem: 'Convite criado com sucesso.',
            convite: {
                id: '674000000000000000000003',
                email,
                status: 'pendente',
                codigo: 'a'.repeat(64),
                expiraEm: new Date(
                    Date.now() + 86400000
                ).toISOString()
            }
        };
    }

    test('deve normalizar o e-mail', () => {

        expect(
            normalizarEmail('  CUIDADOR@EXEMPLO.COM  ')
        ).toBe(email);

    });

    test('deve tratar valores que não são strings', () => {

        expect(normalizarEmail(null)).toBe('');

    });

    test('deve aceitar e-mail válido', () => {

        expect(
            validarEmailConvite(email, administrador)
        ).toBe(email);

    });

    test.each([
        '',
        ' ',
        null,
        undefined
    ])('deve rejeitar e-mail vazio: %p', valor => {

        expect(() =>
            validarEmailConvite(valor, administrador)
        ).toThrow('Informe o e-mail do cuidador.');

    });

    test.each([
        'cuidador',
        'cuidador@',
        '@exemplo.com',
        'cuidador@exemplo',
        'cuidador teste@exemplo.com',
        'a'.repeat(255) + '@exemplo.com'
    ])('deve rejeitar e-mail inválido: %p', valor => {

        expect(() =>
            validarEmailConvite(valor, administrador)
        ).toThrow('Informe um e-mail válido.');

    });

    test('deve impedir convite para o próprio administrador', () => {

        expect(() =>
            validarEmailConvite(
                ' ADMIN@EXEMPLO.COM ',
                administrador
            )
        ).toThrow('Você não pode convidar a si mesmo.');

    });

    test('deve aceitar resposta válida de criação', () => {

        const resposta = criarResposta();

        expect(
            validarRespostaCriacao(resposta, email)
        ).toEqual(resposta.convite);

    });

    test('deve rejeitar resposta sem convite', () => {

        expect(() =>
            validarRespostaCriacao({}, email)
        ).toThrow();

    });

    test.each([
        { id: 'invalido' },
        { email: 'outro@exemplo.com' },
        { status: 'cancelado' },
        { codigo: 'invalido' },
        { codigo: null },
        { expiraEm: 'invalida' },
        { expiraEm: '2000-01-01T00:00:00.000Z' }
    ])('deve rejeitar convite inconsistente: %p', alteracoes => {

        const resposta = criarResposta();

        resposta.convite = {
            ...resposta.convite,
            ...alteracoes
        };

        expect(() =>
            validarRespostaCriacao(resposta, email)
        ).toThrow();

    });

});
