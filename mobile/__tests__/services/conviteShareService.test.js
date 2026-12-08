import * as Clipboard from 'expo-clipboard';
import { Share } from 'react-native';

import {
    copiarCodigoConvite,
    gerarMensagemConvite,
    compartilharConvite,
} from '../../src/services/conviteShareService';

jest.mock('expo-clipboard', () => ({
    setStringAsync: jest.fn(),
}));

const codigo = 'a'.repeat(64);

function criarConvite() {
    return {
        codigo,
        email: 'cuidador@exemplo.com',
        expiraEm: new Date(
            Date.now() + 86400000
        ).toISOString(),
    };
}

describe('conviteShareService', () => {
    let shareSpy;

    beforeEach(() => {
        jest.clearAllMocks();

        Clipboard.setStringAsync.mockResolvedValue(true);

        shareSpy = jest.spyOn(Share, 'share')
            .mockResolvedValue({
                action: Share.sharedAction,
            });
    });

    afterEach(() => {
        shareSpy.mockRestore();
    });

    it('deve copiar um código válido', async () => {
        await expect(
            copiarCodigoConvite(codigo)
        ).resolves.toBe(true);

        expect(Clipboard.setStringAsync)
            .toHaveBeenCalledWith(codigo);
    });

    it.each([
        '',
        null,
        undefined,
        'abc',
        'z'.repeat(64),
    ])('deve rejeitar código inválido: %s', async (valor) => {
        await expect(
            copiarCodigoConvite(valor)
        ).rejects.toThrow();

        expect(Clipboard.setStringAsync)
            .not.toHaveBeenCalled();
    });

    it('deve tratar falha ao copiar', async () => {
        Clipboard.setStringAsync.mockResolvedValue(false);

        await expect(
            copiarCodigoConvite(codigo)
        ).rejects.toThrow();
    });

    it('deve propagar erro da área de transferência', async () => {
        Clipboard.setStringAsync.mockRejectedValue(
            new Error('Falha')
        );

        await expect(
            copiarCodigoConvite(codigo)
        ).rejects.toThrow('Falha');
    });

    it('deve gerar a mensagem do convite', () => {
        const mensagem = gerarMensagemConvite(criarConvite());

        expect(mensagem).toContain(codigo);
        expect(mensagem).toContain('Agenda App');
        expect(mensagem).toContain('Válido até:');
    });

    it('deve rejeitar convite expirado', () => {
        const convite = {
            ...criarConvite(),
            expiraEm: new Date(Date.now() - 1000).toISOString(),
        };

        expect(() => gerarMensagemConvite(convite))
            .toThrow();
    });

    it('deve rejeitar data inválida', () => {
        expect(() => gerarMensagemConvite({
            ...criarConvite(),
            expiraEm: 'invalida',
        })).toThrow();
    });

    it('deve compartilhar o convite', async () => {
        await compartilharConvite(criarConvite());

        expect(shareSpy).toHaveBeenCalledWith({
            title: 'Convite para equipe de cuidado',
            message: expect.stringContaining(codigo),
        });
    });

    it('não deve compartilhar convite inválido', async () => {
        await expect(
            compartilharConvite({ codigo: 'abc' })
        ).rejects.toThrow();

        expect(shareSpy).not.toHaveBeenCalled();
    });

    it('deve propagar falha de compartilhamento', async () => {
        shareSpy.mockRejectedValue(new Error('Falha'));

        await expect(
            compartilharConvite(criarConvite())
        ).rejects.toThrow('Falha');
    });
});